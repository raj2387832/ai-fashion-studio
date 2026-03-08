import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Palette, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";
import { supabase } from "@/integrations/supabase/client";

interface StyleOption {
  id: string;
  name: string;
  image_url: string | null;
  prompt: string | null;
}

const OutfitGenerator = () => {
  const [image, setImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [dbStyles, setDbStyles] = useState<StyleOption[]>([]);
  const [loadingStyles, setLoadingStyles] = useState(true);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("clothing_styles")
        .select("id, name, image_url, prompt")
        .eq("is_active", true)
        .filter("tool_type", "eq", "outfit-generator")
        .order("created_at", { ascending: true });
      setDbStyles((data as StyleOption[]) || []);
      setLoadingStyles(false);
    };
    fetch();
  }, []);

  const useDb = dbStyles.length > 0;

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (useDb && !selectedStyle) { toast.error("Please select a style"); return; }
    setGenerating(true);
    try {
      const allImages: string[] = [];
      const count = useDb ? 2 : 3;

      for (let i = 0; i < count; i++) {
        let opts: Record<string, string> = { variation: String(i + 1) };

        if (useDb && selectedStyle) {
          const style = dbStyles.find(s => s.id === selectedStyle);
          opts.clothingType = style?.prompt || style?.name || "trendy outfit";
          if (style?.image_url) opts.referenceImage = style.image_url;
        }

        const images = await aiGenerate({
          tool: "outfit-generator",
          imageBase64: image,
          options: opts,
        });
        allImages.push(...images);
      }
      setResults(allImages.filter(Boolean));
      if (allImages.length > 0) toast.success(`${allImages.length} outfit(s) generated!`);
      else toast.error("No images generated. Try again.");
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <Palette className="h-8 w-8 text-accent" />
          AI Outfit Generator
        </h1>
        <p className="mt-1 text-muted-foreground">Upload a photo and AI will generate multiple outfit variations.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
              <CardDescription>Use a clear full-body photo.</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUploader
                onImageSelect={(_, preview) => { setImage(preview); setResults([]); }}
                currentImage={image}
                onClear={() => { setImage(null); setResults([]); }}
              />
            </CardContent>
          </Card>

          {/* Style selector from admin content management */}
          {loadingStyles ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : useDb ? (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="font-serif text-lg">Select Style</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-2">
                  {dbStyles.map(s => (
                    <button key={s.id} onClick={() => setSelectedStyle(s.id)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-lg border p-2 transition-all overflow-hidden",
                        selectedStyle === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                      )}>
                      {s.image_url ? (
                        <img src={s.image_url} alt={s.name} className="w-full aspect-square rounded object-cover" />
                      ) : (
                        <div className="w-full aspect-square rounded bg-muted flex items-center justify-center text-2xl">👗</div>
                      )}
                      <span className="text-xs font-medium text-foreground truncate w-full text-center">{s.name}</span>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating}>
            {generating ? <><Loader2 className="h-4 w-4 animate-spin" />Generating outfits...</> : <><Sparkles className="h-4 w-4" />Generate Outfits</>}
          </Button>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-4 font-serif text-xl font-semibold text-foreground">Generated Outfits</h2>
          {generating ? (
            <div className="grid grid-cols-3 gap-3">
              {Array(3).fill(0).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {results.map((img, i) => (
                <div key={i} className="group relative overflow-hidden rounded-xl border border-border">
                  <img src={img} alt={`Outfit ${i + 1}`} className="aspect-[3/4] w-full object-cover" />
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3">
                    <Button size="sm" variant="secondary" className="gap-1" onClick={() => { downloadImage(img, `outfit-${i + 1}.png`); toast.success("Download started!"); }}>
                      <Download className="h-3 w-3" /> Download
                    </Button>
                  </div>
                  <span className="absolute top-2 left-2 rounded-full bg-background/70 px-2 py-0.5 text-xs font-semibold text-foreground backdrop-blur">
                    #{i + 1}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border">
              <p className="text-sm text-muted-foreground">Upload a photo and click generate</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OutfitGenerator;
