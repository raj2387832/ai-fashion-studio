import { supabase } from "@/integrations/supabase/client";

interface GenerateOptions {
  tool: "clothes-changer" | "outfit-generator" | "background-changer" | "fashion-photoshoot" | "object-remover";
  imageBase64: string;
  options?: Record<string, string>;
}

async function applyWatermark(imageBase64: string): Promise<string> {
  try {
    const { data, error } = await supabase.functions.invoke("apply-watermark", {
      body: { imageBase64 },
    });
    if (error || !data?.image) return imageBase64;
    return data.image;
  } catch {
    return imageBase64;
  }
}

async function saveGeneration(toolName: string, outputUrl: string) {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    await supabase.from("generations").insert({
      user_id: user.id,
      tool_name: toolName,
      output_url: outputUrl,
      status: "completed",
    });
  } catch {
    // silently fail - don't block the user experience
  }
}

export async function aiGenerate({ tool, imageBase64, options = {} }: GenerateOptions): Promise<string[]> {
  const { data, error } = await supabase.functions.invoke("ai-fashion-generate", {
    body: { tool, imageBase64, options },
  });

  if (error) {
    throw new Error(error.message || "AI generation failed");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  const images: string[] = data?.images?.filter((url: string) => url) || [];

  // Apply watermark to each generated image (edge function checks plan internally)
  const watermarked = await Promise.all(images.map(img => applyWatermark(img)));

  // Save each generation to history
  await Promise.all(watermarked.map(img => saveGeneration(tool, img)));

  return watermarked;
}
