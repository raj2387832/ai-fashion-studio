import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Camera, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";

const styles = [
  { id: "editorial", label: "Editorial" },
  { id: "catalog", label: "Catalog" },
  { id: "streetstyle", label: "Street Style" },
  { id: "glamour", label: "Glamour" },
];

const FashionPhotoshoot = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState("editorial");
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<string[]>([]);

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    setGenerating(true);
    try {
      const allImages: string[] = [];
      for (let i = 0; i < 2; i++) {
        const images = await aiGenerate({
          tool: "fashion-photoshoot",
          imageBase64: image,
          options: { style: styles.find(s => s.id === selectedStyle)?.label || selectedStyle },
        });
        allImages.push(...images);
      }
      setResults(allImages.length > 0 ? allImages : []);
      if (allImages.length > 0) {
        toast.success("Photoshoot images generated!");
      } else {
        toast.error("No images generated. Please try again.");
      }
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
          <Camera className="h-8 w-8 text-accent" />
          AI Fashion Photoshoot
        </h1>
        <p className="mt-1 text-muted-foreground">Transform casual photos into professional fashion photoshoots.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
            </CardHeader>
            <CardContent>
              <ImageUploader
                onImageSelect={(_, preview) => { setImage(preview); setResults([]); }}
                currentImage={image}
                onClear={() => { setImage(null); setResults([]); }}
              />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader><CardTitle className="font-serif text-lg">Photoshoot Style</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {styles.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setSelectedStyle(s.id)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-sm font-medium transition-all",
                      selectedStyle === s.id ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:border-primary/30"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating}>
            {generating ? <><Loader2 className="h-4 w-4 animate-spin" />Creating photoshoot...</> : <><Sparkles className="h-4 w-4" />Generate Photoshoot</>}
          </Button>
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-4 font-serif text-xl font-semibold text-foreground">Photoshoot Results</h2>
          {generating ? (
            <div className="grid grid-cols-2 gap-3">
              {Array(2).fill(0).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((img, i) => (
                <div key={i} className="group relative overflow-hidden rounded-xl border border-border">
                  <img src={img} alt={`Shot ${i + 1}`} className="aspect-[3/4] w-full object-cover" />
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3">
                    <Button size="sm" variant="secondary" className="gap-1" onClick={() => { downloadImage(img, `photoshoot-${i + 1}.png`); toast.success("Download started!"); }}><Download className="h-3 w-3" />Download</Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border">
              <p className="text-sm text-muted-foreground">Upload a photo and generate your photoshoot</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FashionPhotoshoot;
