import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "AI services are temporarily unavailable. Please contact administrator." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { tool, imageBase64, options } = await req.json();

    let prompt = "";

    switch (tool) {
      case "clothes-changer":
        prompt = `You are a fashion AI. Take this photo of a person and reimagine them wearing a ${options.clothingType || "t-shirt"}. Generate a realistic fashion photo showing the person in the new clothing style. Keep the person's face and body proportions the same, only change the clothing.`;
        break;
      case "outfit-generator":
        prompt = `You are a fashion AI. Take this photo of a person and generate a creative new outfit variation. Create a stylish, trendy outfit that suits the person. Keep the person recognizable but give them a completely new fashionable look.`;
        break;
      case "background-changer":
        prompt = `You are a fashion AI. Take this photo and change the background to a ${options.background || "studio"} setting. Keep the person exactly the same but replace the background with a professional ${options.background || "studio"} environment. Make it look natural and realistic.`;
        break;
      case "fashion-photoshoot":
        prompt = `You are a professional fashion photographer AI. Transform this casual photo into a professional ${options.style || "editorial"} fashion photoshoot image. Enhance the lighting, composition, and overall aesthetic to match a high-end ${options.style || "editorial"} fashion magazine look.`;
        break;
      default:
        return new Response(
          JSON.stringify({ error: "Unknown tool specified" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    const messages: any[] = [
      {
        role: "user",
        content: imageBase64
          ? [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: imageBase64 } },
            ]
          : prompt,
      },
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-pro-image-preview",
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
      console.error("AI gateway error:", response.status, errorText);
      return new Response(
        JSON.stringify({ error: "AI generation failed. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const generatedImages = data.choices?.[0]?.message?.images || [];
    const textContent = data.choices?.[0]?.message?.content || "";

    return new Response(
      JSON.stringify({
        images: generatedImages.map((img: any) => img.image_url?.url || ""),
        text: textContent,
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
