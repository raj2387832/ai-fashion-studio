import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function getApiKey(): Promise<{ key: string; provider: "gemini" | "lovable" } | null> {
  // First try admin_settings for user-configured Gemini key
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
    if (data?.setting_value) {
      return { key: data.setting_value, provider: "gemini" };
    }
  } catch (e) {
    console.error("Failed to read admin_settings:", e);
  }

  // Fallback to LOVABLE_API_KEY (for development/testing)
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  if (lovableKey) return { key: lovableKey, provider: "lovable" };

  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiConfig = await getApiKey();
    if (!apiConfig) {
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
          ? `You are a fashion AI. Take this photo of a person and reimagine them wearing: ${options.clothingType}. Generate a realistic fashion photo showing the person in this exact style. Keep the person's face and body the same, only change the outfit to match the description precisely.`
          : `You are a fashion AI. Take this photo of a person and generate a creative new outfit variation ${options.variation ? `(variation #${options.variation})` : ""}. Create a stylish, trendy outfit that suits the person. Keep the person recognizable but give them a completely new fashionable look.`;
        break;
      case "background-changer":
        prompt = `You are a fashion AI. Take this photo and change the background to: ${options.background || "a studio"}. Keep the person exactly the same but replace the background with a professional ${options.background || "studio"} environment. Make it look natural and realistic.`;
        break;
      case "fashion-photoshoot":
        prompt = `You are a professional fashion photographer AI. Transform this casual photo into a professional ${options.style || "editorial"} fashion photoshoot image. Enhance the lighting, composition, and overall aesthetic to match a high-end fashion magazine look.`;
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
        ? "The following reference image shows the desired background style. Match this background environment:"
        : "The following reference image shows the desired style/aesthetic. Use it as visual reference:";
      contentParts.push({ type: "text", text: refInstruction });
      contentParts.push({ type: "image_url", image_url: { url: options.referenceImage } });
    }

    const messages: any[] = [
      { role: "user", content: contentParts.length === 1 ? prompt : contentParts },
    ];

    // Route to correct API based on provider
    let apiUrl: string;
    let authHeader: string;

    if (apiConfig.provider === "gemini") {
      apiUrl = `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`;
      authHeader = `Bearer ${apiConfig.key}`;
    } else {
      apiUrl = "https://ai.gateway.lovable.dev/v1/chat/completions";
      authHeader = `Bearer ${apiConfig.key}`;
    }

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: apiConfig.provider === "gemini" ? "gemini-2.0-flash-exp-image-generation" : "google/gemini-3-pro-image-preview",
        messages,
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI usage limit reached. Please contact administrator." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI generation failed. Please check your API key in AI Settings." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    // Handle response - Gemini direct API returns inline_data, Lovable gateway returns images array
    let generatedImages: string[] = [];
    
    if (apiConfig.provider === "gemini") {
      // Gemini OpenAI-compatible endpoint returns images in choices[0].message.images
      const images = data.choices?.[0]?.message?.images || [];
      generatedImages = images.map((img: any) => img.image_url?.url || "").filter(Boolean);
      
      // Also check for inline content parts (some Gemini responses)
      if (generatedImages.length === 0) {
        const parts = data.candidates?.[0]?.content?.parts || [];
        for (const part of parts) {
          if (part.inlineData?.data) {
            generatedImages.push(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
          }
        }
      }
    } else {
      const images = data.choices?.[0]?.message?.images || [];
      generatedImages = images.map((img: any) => img.image_url?.url || "").filter(Boolean);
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
