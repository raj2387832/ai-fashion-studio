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
        JSON.stringify({ error: "AI services are temporarily unavailable." }),
        { status: 503, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { tool, imageBase64, options } = await req.json();

    // Build prompt based on tool
    let prompt = "";
    switch (tool) {
      case "clothes-changer":
        prompt = `You are a fashion AI. Take this photo of a person and reimagine them wearing: ${options.clothingType || "a t-shirt"}. Generate a realistic fashion photo showing the person in exactly this new clothing. Keep the person's face and body proportions the same, only change the clothing to match the description precisely.`;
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
        prompt = `You are a professional photo retouching AI specializing in object removal / inpainting.

TASK: I will give you TWO images:
1. The ORIGINAL photo.
2. A MASK image — it has a BLACK background with WHITE painted areas.

INSTRUCTIONS:
- ONLY erase and inpaint the regions that are WHITE in the mask. Everything that is BLACK in the mask must remain COMPLETELY UNCHANGED — pixel for pixel.
- Fill the removed areas with a natural continuation of the surrounding background (textures, colors, patterns, perspective).
- The output must be the same dimensions and framing as the original.
- Do NOT add, move, or modify any element outside the white mask regions.
- The result should look as if the removed objects were never there.`;
        break;
      default:
        return new Response(
          JSON.stringify({ error: "Unknown tool specified" }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
    }

    // Build message content with user image + optional reference image
    const contentParts: any[] = [{ type: "text", text: prompt }];

    // Add user's photo
    if (imageBase64) {
      contentParts.push({ type: "image_url", image_url: { url: imageBase64 } });
    }

    // Add mask image for object remover
    if (tool === "object-remover" && options.maskBase64) {
      contentParts.push({ type: "text", text: "The following is the mask image. White areas indicate what to remove:" });
      contentParts.push({ type: "image_url", image_url: { url: options.maskBase64 } });
    }

    // Add reference style image if provided (from admin content management)
    if (options.referenceImage) {
      const refInstruction = tool === "clothes-changer"
        ? "The following reference image shows the exact clothing item to apply to the person. Match this clothing as closely as possible:"
        : tool === "background-changer"
        ? "The following reference image shows the desired background style. Match this background environment:"
        : "The following reference image shows the desired style/aesthetic. Use it as visual reference:";
      
      contentParts.push({ type: "text", text: refInstruction });
      contentParts.push({ type: "image_url", image_url: { url: options.referenceImage } });
    }

    const messages: any[] = [
      {
        role: "user",
        content: contentParts.length === 1 ? prompt : contentParts,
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

    return new Response(
      JSON.stringify({
        images: generatedImages.map((img: any) => img.image_url?.url || ""),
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
