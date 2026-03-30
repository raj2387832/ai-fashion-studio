import { supabase } from "@/integrations/supabase/client";

interface GenerateOptions {
  tool: "clothes-changer" | "outfit-generator" | "background-changer" | "fashion-photoshoot" | "object-remover" | "hairstyle-changer";
  imageBase64: string;
  options?: Record<string, string>;
}

async function applyWatermark(imageBase64: string): Promise<string> {
  try {
    const response = await fetch("/api/apply-watermark", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64 }),
    });
    const data = await response.json();
    if (!data?.image) return imageBase64;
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
  }
}

export async function aiGenerate({ tool, imageBase64, options = {} }: GenerateOptions): Promise<string[]> {
  const response = await fetch("/api/ai-fashion-generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tool, imageBase64, options }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error || "AI generation failed");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  const images: string[] = data?.images?.filter((url: string) => url) || [];

  const watermarked = await Promise.all(images.map(img => applyWatermark(img)));

  await Promise.all(watermarked.map(img => saveGeneration(tool, img)));

  return watermarked;
}
