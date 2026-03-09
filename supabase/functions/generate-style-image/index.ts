import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function getApiKey(): Promise<{ key: string; provider: "gemini" | "lovable" } | null> {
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
    if (data?.setting_value) return { key: data.setting_value, provider: "gemini" };
  } catch (e) {
    console.error("Failed to read admin_settings:", e);
  }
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
        messages: [{ role: "user", content: fullPrompt }],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI generation failed. Check your API key in AI Settings." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    
    let imageUrl = "";
    
    const choice = data.choices?.[0]?.message;
    const images = choice?.images || [];
    if (images.length > 0) {
      imageUrl = images[0]?.image_url?.url || "";
    }
    
    // Fallback: check inline_data in content parts
    if (!imageUrl && choice?.content) {
      // Try to find base64 image in content
      try {
        const parts = typeof choice.content === 'string' ? [] : (choice.content || []);
        for (const part of parts) {
          if (part?.inline_data?.data) {
            imageUrl = `data:${part.inline_data.mime_type || 'image/png'};base64,${part.inline_data.data}`;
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
