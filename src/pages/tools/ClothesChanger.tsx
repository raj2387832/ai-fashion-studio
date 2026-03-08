import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Shirt, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";
import { supabase } from "@/integrations/supabase/client";

interface ClothingStyle {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  prompt: string | null;
}

const ClothesChanger = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedClothing, setSelectedClothing] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [styles, setStyles] = useState<ClothingStyle[]>([]);
  const [loadingStyles, setLoadingStyles] = useState(true);

  useEffect(() => {
    const fetchStyles = async () => {
      const { data } = await supabase
        .from("clothing_styles")
        .select("id, name, category, image_url, prompt")
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      setStyles((data as ClothingStyle[]) || []);
      setLoadingStyles(false);
    };
    fetchStyles();
  }, []);

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (!selectedClothing) { toast.error("Please select a clothing type"); return; }
    setGenerating(true);
    try {
      const style = styles.find(s => s.id === selectedClothing);
      const clothingDescription = style?.prompt || style?.name || selectedClothing;
      const images = await aiGenerate({
        tool: "clothes-changer",
        imageBase64: image,
        options: { clothingType: clothingDescription },
      });
      setResult(images[0] || image);
      toast.success("Outfit generated successfully!");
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
          <Shirt className="h-8 w-8 text-primary" />
          AI Clothes Changer
        </h1>
        <p className="mt-1 text-muted-foreground">Upload a photo and change the clothing style with AI.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
              <CardDescription>Upload a clear, full-body photo for best results.</CardDescription>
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
              <CardTitle className="font-serif text-lg">Select Clothing</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStyles ? (
                <div className="flex justify-center py-6">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : styles.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-6">No styles available yet.</p>
              ) : (
                <div className="grid grid-cols-4 gap-2">
                  {styles.map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSelectedClothing(style.id)}
                      className={cn(
                        "flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition-all overflow-hidden",
                        selectedClothing === style.id
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-border hover:border-primary/30 text-muted-foreground"
                      )}
                    >
                      {style.image_url ? (
                        <img src={style.image_url} alt={style.name} className="w-full aspect-square rounded object-cover" />
                      ) : (
                        <div className="w-full aspect-square rounded bg-muted flex items-center justify-center text-2xl">👕</div>
                      )}
                      <span className="text-xs font-medium truncate w-full">{style.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating}>
            {generating ? (
              <><Loader2 className="h-4 w-4 animate-spin" />Generating...</>
            ) : (
              <><Sparkles className="h-4 w-4" />Generate New Outfit</>
            )}
          </Button>
        </div>

        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Result</CardTitle>
          </CardHeader>
          <CardContent>
            {generating ? (
              <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl bg-muted">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground">AI is working its magic...</p>
                <div className="mt-3 h-2 w-48 overflow-hidden rounded-full bg-secondary">
                  <div className="h-full w-1/2 animate-shimmer bg-gradient-to-r from-primary/20 via-primary to-primary/20 bg-[length:200%_100%]" />
                </div>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-border overflow-hidden">
                  <img src={result} alt="Generated result" className="w-full aspect-[3/4] object-cover" />
                </div>
                <Button variant="outline" className="w-full gap-2" onClick={() => { downloadImage(result!, "clothes-changer-result.png"); toast.success("Download started!"); }}>
                  <Download className="h-4 w-4" />
                  Download HD Result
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

export default ClothesChanger;
