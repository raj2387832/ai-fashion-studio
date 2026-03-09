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

    // Read the error body to check if it's a permanent quota exhaustion
    lastErrorBody = await lastResponse.text();

    // Daily quota fully exhausted (limit: 0) — no point retrying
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
        JSON.stringify({ error: "AI provider not configured. Add your Google Gemini API key in Admin → AI Settings." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { prompt, toolType } = await req.json();

    if (!prompt || typeof prompt !== "string") {
      return new Response(
        JSON.stringify({ error: "A prompt is required." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    let fullPrompt: string;
    switch (toolType) {
      case "background-changer":
        fullPrompt = `Generate a high-quality photograph of a scene/environment for use as a photo background. The scene is: ${prompt}. Show ONLY the environment/background — no people, no mannequins. Professional wide-angle photography, suitable as a backdrop for portrait photography.`;
        break;
      case "fashion-photoshoot":
        fullPrompt = `Generate a mood board or aesthetic reference image representing this photoshoot style: ${prompt}. Show the lighting, color palette, and visual tone. Editorial fashion magazine atmosphere.`;
        break;
      case "image-generator":
        fullPrompt = `Generate a sample artwork in this artistic style: ${prompt}. Show the visual style, color palette, and aesthetic clearly. Visually striking and representative.`;
        break;
      case "outfit-generator":
        fullPrompt = `Generate a high-quality fashion flat lay or styled outfit image showing: ${prompt}. Display the complete outfit laid out neatly. Professional e-commerce style, clean background, well-lit. No person wearing the clothes.`;
        break;
      case "clothes-changer":
      default:
        fullPrompt = `Generate a high-quality product image of a clothing item on a clean white background. The clothing item is: ${prompt}. Show only the clothing item, no person wearing it. Professional e-commerce style product photography.`;
        break;
    }

    const { response, errorBody } = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gemini-2.5-flash-image",
          messages: [{ role: "user", content: fullPrompt }],
          modalities: ["image", "text"],
        }),
      }
    );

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
      const errText = errorBody || (await response.text());
      console.error("AI API error:", response.status, errText);
      return new Response(
        JSON.stringify({ error: "AI generation failed. Check your API key in AI Settings." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();

    let imageUrl = "";

    // OpenAI-compatible format
    const choice = data.choices?.[0]?.message;
    const images = choice?.images || [];
    if (images.length > 0) {
      imageUrl = images[0]?.image_url?.url || "";
    }

    // Fallback: check inline_data in content parts
    if (!imageUrl && choice?.content) {
      try {
        const parts = typeof choice.content === "string" ? [] : choice.content || [];
        for (const part of parts) {
          if (part?.inline_data?.data) {
            imageUrl = `data:${part.inline_data.mime_type || "image/png"};base64,${part.inline_data.data}`;
            break;
          }
        }
      } catch {}
    }

    // Fallback: Gemini native format
    if (!imageUrl) {
      const parts = data.candidates?.[0]?.content?.parts || [];
      for (const part of parts) {
        if (part.inlineData?.data) {
          imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!imageUrl) {
      return new Response(
        JSON.stringify({ error: "No image was generated. Try a different prompt." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ image: imageUrl }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("generate-style-image error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
