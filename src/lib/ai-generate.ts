import { supabase } from "@/integrations/supabase/client";

interface GenerateOptions {
  tool: "clothes-changer" | "outfit-generator" | "background-changer" | "fashion-photoshoot" | "object-remover";
  imageBase64: string;
  options?: Record<string, string>;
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

  return data?.images?.filter((url: string) => url) || [];
}
