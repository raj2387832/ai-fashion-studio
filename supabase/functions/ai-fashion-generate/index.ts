import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function getGeminiApiKey(): Promise<string | null> {
  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data } = await supabaseAdmin
      .from("admin_settings")
      .select("setting_value, is_enabled")
      .eq("setting_key", "gemini_api_key")
      .eq("is_enabled", true)
      .maybeSingle();
    if (data?.setting_value) return data.setting_value;
  } catch (e) {
    console.error("Failed to read admin_settings:", e);
  }
  return null;
}

async function fetchWithRetry(url: string, options: RequestInit, maxRetries = 3): Promise<{ response: Response; errorBody?: string }> {
  let lastResponse: Response | null = null;
  let lastErrorBody = "";

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    lastResponse = await fetch(url, options);

    if (lastResponse.status !== 429) {
      return { response: lastResponse };
    }

    lastErrorBody = await lastResponse.text();

    // Daily quota fully exhausted — no point retrying
    if (lastErrorBody.includes('"limit": 0') || lastErrorBody.includes("limit: 0")) {
      return { response: lastResponse, errorBody: lastErrorBody };
    }

    // Transient rate limit — retry with exponential backoff + jitter
    if (attempt < maxRetries - 1) {
      const retryAfter = lastResponse.headers.get("Retry-After");
      let waitMs = Math.pow(2, attempt) * 2000 + Math.random() * 1000;
      if (retryAfter) {
        const parsed = parseInt(retryAfter, 10);
        if (!isNaN(parsed) && parsed > 0) waitMs = parsed * 1000;
      }
      console.log(`Rate limited, retrying in ${Math.round(waitMs)}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }

  return { response: lastResponse!, errorBody: lastErrorBody };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = await getGeminiApiKey();
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "AI provider not configured. Please add your Google Gemini API key in Admin → AI Settings." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { tool, imageBase64, options } = await req.json();

    // Build prompt based on tool
    let prompt = "";
    switch (tool) {
      case "clothes-changer":
        prompt = `You are a professional fashion virtual try-on AI. Your task: take the person in the provided photo and dress them EXACTLY in the clothing described below. CRITICAL RULES: 1) Keep the person's face, skin tone, hair, and body shape IDENTICAL. 2) ONLY change their clothing to EXACTLY match: "${options.clothingType || "a t-shirt"}". 3) If a reference clothing image is provided, replicate that EXACT garment — same color, pattern, fabric, cut, and style — on the person. 4) Maintain realistic lighting, shadows, and fabric draping. 5) Output a single photorealistic image.`;
        break;
      case "outfit-generator":
        prompt = options.clothingType
          ? `You are an expert fashion stylist AI. Your task: take the person in the provided photo and dress them in EXACTLY this outfit: "${options.clothingType}". CRITICAL RULES: 1) Keep the person's face, skin tone, hair, body shape, and pose IDENTICAL — do NOT alter their appearance. 2) Replace ONLY their clothing with the described outfit. 3) If a reference image is provided, replicate that EXACT outfit — same color, pattern, fabric, cut, and style details. 4) Maintain realistic lighting, shadows, and fabric draping consistent with the original photo. 5) Output a single photorealistic full-body image.`
          : `You are an expert fashion stylist AI. Take this photo and create a completely new, stylish outfit variation ${options.variation ? `(variation #${options.variation}, make it distinctly different from other variations)` : ""}. CRITICAL RULES: 1) Keep the person's face, skin tone, hair, and body shape IDENTICAL. 2) ONLY change their clothing to a creative, trendy new outfit. 3) Each variation must be a COMPLETELY DIFFERENT style (e.g., casual streetwear, formal elegant, sporty athletic, bohemian). 4) Maintain realistic lighting and fabric draping. 5) Output a single photorealistic full-body image.`;
        break;
      case "background-changer":
        prompt = `You are a professional photo compositing AI. Your task: take this photo and replace ONLY the background with: "${options.background || "a professional studio"}". CRITICAL RULES: 1) Keep the person EXACTLY the same — same pose, clothing, face, hair, expression, and body position. Do NOT alter the person in ANY way. 2) Seamlessly replace the background with a realistic "${options.background || "professional studio"}" environment. 3) Match the lighting and color temperature of the new background to the person for a natural composite. 4) Ensure proper shadows and ground contact between the person and the new background. 5) If a reference background image is provided, replicate that EXACT environment — same setting, mood, colors, and atmosphere. 6) Output a single photorealistic image.`;
        break;
      case "fashion-photoshoot":
        prompt = `You are an elite fashion photographer AI. Transform this photo into a stunning professional "${options.style || "editorial"}" fashion photoshoot image. CRITICAL RULES: 1) Keep the person's face and identity IDENTICAL — do NOT change their facial features. 2) Enhance the overall image to match a high-end "${options.style || "editorial"}" fashion magazine aesthetic. 3) Apply professional lighting: dramatic highlights, soft shadows, and cinematic depth. 4) Improve composition and framing for a magazine-worthy shot. 5) If a reference style image is provided, replicate that EXACT photographic style — same mood, lighting setup, color grading, and artistic direction. 6) The result should look like it was shot by a top fashion photographer for Vogue or Harper's Bazaar. 7) Output a single photorealistic fashion image.`;
        break;
      case "object-remover":
        prompt = `I am providing two images. The FIRST image is the original clean photo. The SECOND image is the same photo but with semi-transparent RED paint over the areas I want removed. Your task: take the FIRST (original) image and erase/remove everything that is painted red in the SECOND image. Fill those areas with natural background that blends seamlessly. Do NOT add any new objects, people, text, or elements. Do NOT change anything that is NOT painted red. Output a single clean image.`;
        break;
      default:
        return new Response(
          JSON.stringify({ error: "Unknown tool specified" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    // Build message content with user image + optional reference image
    const contentParts: any[] = [{ type: "text", text: prompt }];

    if (tool === "object-remover") {
      if (imageBase64) contentParts.push({ type: "image_url", image_url: { url: imageBase64 } });
      if (options.overlayBase64) {
        contentParts.push({ type: "text", text: "Above is the original. Below is the same image with RED paint marking areas to remove:" });
        contentParts.push({ type: "image_url", image_url: { url: options.overlayBase64 } });
      }
    } else if (imageBase64) {
      contentParts.push({ type: "image_url", image_url: { url: imageBase64 } });
    }

    if (options.referenceImage) {
      const refInstruction = tool === "clothes-changer"
        ? "REFERENCE CLOTHING IMAGE BELOW — This is the EXACT garment the person must wear. Replicate this clothing item precisely: same color, pattern, fabric texture, neckline, sleeves, and overall design. Do NOT deviate from this reference:"
        : tool === "background-changer"
        ? "REFERENCE BACKGROUND IMAGE BELOW — This is the EXACT environment/setting to use. Replicate this background precisely: same location type, lighting, colors, depth, and atmosphere. Place the person naturally in this environment:"
        : tool === "outfit-generator"
        ? "REFERENCE OUTFIT IMAGE BELOW — This is the EXACT outfit the person must wear. Replicate this outfit precisely: same garments, colors, patterns, fabrics, and styling. Do NOT deviate from this reference:"
        : tool === "fashion-photoshoot"
        ? "REFERENCE STYLE IMAGE BELOW — This is the EXACT photographic style to replicate. Match this lighting setup, color grading, mood, composition style, and artistic direction precisely:"
        : "The following reference image shows the desired style/aesthetic. Use it as visual reference:";
      contentParts.push({ type: "text", text: refInstruction });
      contentParts.push({ type: "image_url", image_url: { url: options.referenceImage } });
    }

    const messages: any[] = [
      { role: "user", content: contentParts.length === 1 ? prompt : contentParts },
    ];

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`;

    const { response, errorBody } = await fetchWithRetry(apiUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gemini-2.5-flash-image",
        messages,
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        const isDailyExhausted = errorBody && (errorBody.includes('"limit": 0') || errorBody.includes("limit: 0"));
        console.error("AI API rate limit:", errorBody || "no body");
        return new Response(
          JSON.stringify({
            error: isDailyExhausted
              ? "Daily AI quota exhausted. Please wait until tomorrow or upgrade to a paid Google AI plan at https://ai.google.dev."
              : "Rate limit exceeded. Please try again in a moment.",
          }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please contact administrator." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errText = errorBody || (await response.text());
      console.error("AI API error:", response.status, errText);
      return new Response(
        JSON.stringify({ error: "AI generation failed. Please check your API key in AI Settings." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    // Extract generated images from Gemini response
    let generatedImages: string[] = [];

    // OpenAI-compatible format
    const images = data.choices?.[0]?.message?.images || [];
    generatedImages = images.map((img: any) => img.image_url?.url || "").filter(Boolean);

    // Fallback: Gemini native inline_data format
    if (generatedImages.length === 0) {
      const parts = data.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          generatedImages.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
        }
      }
    }

    return new Response(
      JSON.stringify({
        images: generatedImages,
        text: data.choices?.[0]?.message?.content || "",
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("ai-fashion-generate error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
