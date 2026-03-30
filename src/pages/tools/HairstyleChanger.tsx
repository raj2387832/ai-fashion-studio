import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Scissors, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";
import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_HAIRSTYLES } from "@/data/default-hairstyles";

interface HairstyleOption {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  prompt: string | null;
}

const CATEGORY_EMOJIS: Record<string, string> = {
  "All": "🎨",
  "Classic": "💈",
  "Modern": "✂️",
  "Trendy": "🔥",
  "Anime": "⚔️",
};

const HairstyleChanger = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [styles, setStyles] = useState<HairstyleOption[]>([]);
  const [loadingStyles, setLoadingStyles] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    const fetchStyles = async () => {
      try {
        const { data, error } = await supabase
          .from("clothing_styles")
          .select("id, name, category, image_url, prompt")
          .eq("is_active", true)
          .filter("tool_type", "eq", "hairstyle-changer")
          .order("created_at", { ascending: true });

        const dbStyles = (!error && data && data.length > 0) ? (data as HairstyleOption[]) : [];
        setStyles(dbStyles.length > 0 ? dbStyles : DEFAULT_HAIRSTYLES);
      } catch {
        setStyles(DEFAULT_HAIRSTYLES);
      }
      setLoadingStyles(false);
    };
    fetchStyles();
  }, []);

  const categories = ["All", ...Array.from(new Set(styles.map(s => s.category)))];
  const filteredStyles = selectedCategory === "All" ? styles : styles.filter(s => s.category === selectedCategory);

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (!selectedStyle) { toast.error("Please select a hairstyle"); return; }
    setGenerating(true);
    try {
      const style = styles.find(s => s.id === selectedStyle);
      const hairstyleDescription = style?.prompt || style?.name || selectedStyle;

      const images = await aiGenerate({
        tool: "hairstyle-changer",
        imageBase64: image,
        options: {
          hairstyle: hairstyleDescription,
        },
      });
      setResult(images[0] || null);
      if (images[0]) toast.success("Hairstyle generated successfully!");
      else toast.error("No image generated. Try again.");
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
          <Scissors className="h-8 w-8 text-primary" />
          AI Hairstyle Changer
        </h1>
        <p className="mt-1 text-muted-foreground">Upload a photo and try on different hairstyles with AI.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
              <CardDescription>Upload a clear face photo for best results.</CardDescription>
            </CardHeader>
            <CardContent>
              <ImageUploader
                onImageSelect={(_, preview) => { setImage(preview); setResult(null); }}
                currentImage={image}
                onClear={() => { setImage(null); setResult(null); }}
              />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Select Hairstyle</CardTitle>
              <CardDescription>{styles.length} styles available</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingStyles ? (
                <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map(cat => (
                      <button key={cat} onClick={() => setSelectedCategory(cat)}
                        className={cn(
                          "px-3 py-1.5 rounded-full text-xs font-medium transition-all",
                          selectedCategory === cat
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted hover:bg-muted/80 text-muted-foreground"
                        )}>
                        {CATEGORY_EMOJIS[cat] || "🏷️"} {cat}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-4 gap-2 max-h-[400px] overflow-y-auto pr-1">
                    {filteredStyles.map(style => (
                      <button key={style.id} onClick={() => setSelectedStyle(style.id)}
                        className={cn(
                          "flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition-all overflow-hidden",
                          selectedStyle === style.id
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border hover:border-primary/30 text-muted-foreground"
                        )}>
                        {style.image_url ? (
                          <img src={style.image_url} alt={style.name} className="w-full aspect-square rounded object-cover" />
                        ) : (
                          <div className="w-full aspect-square rounded bg-muted flex items-center justify-center text-2xl">
                            {style.category === "Anime" ? "⚔️" : "✂️"}
                          </div>
                        )}
                        <span className="text-xs font-medium truncate w-full">{style.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating}>
            {generating ? <><Loader2 className="h-4 w-4 animate-spin" />Generating...</> : <><Sparkles className="h-4 w-4" />Generate New Hairstyle</>}
          </Button>
        </div>

        <Card className="border-border">
          <CardHeader><CardTitle className="font-serif text-lg">Result</CardTitle></CardHeader>
          <CardContent>
            {generating ? (
              <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl bg-muted">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground">AI is working its magic...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-border overflow-hidden">
                  <img src={result} alt="Generated result" className="w-full aspect-[3/4] object-cover" />
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => { downloadImage(result!, "hairstyle-changer-result.png"); toast.success("Download started!"); }}>
                  <Download className="h-4 w-4" /> Download HD Result
                </Button>
              </div>
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center rounded-xl border-2 border-dashed border-border">
                <p className="text-sm text-muted-foreground">Your result will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HairstyleChanger;
