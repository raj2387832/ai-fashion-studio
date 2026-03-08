import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Image as ImageIcon, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";
import { supabase } from "@/integrations/supabase/client";

import bgStudio from "@/assets/bg-studio.jpg";
import bgStreet from "@/assets/bg-street.jpg";
import bgBeach from "@/assets/bg-beach.jpg";
import bgLuxury from "@/assets/bg-luxury.jpg";
import bgNature from "@/assets/bg-nature.jpg";
import bgUrban from "@/assets/bg-urban.jpg";
import bgCafe from "@/assets/bg-cafe.jpg";
import bgGarden from "@/assets/bg-garden.jpg";
import bgMountain from "@/assets/bg-mountain.jpg";
import bgRunway from "@/assets/bg-runway.jpg";
import bgRooftop from "@/assets/bg-rooftop.jpg";
import bgGallery from "@/assets/bg-gallery.jpg";

interface StyleOption {
  id: string;
  name: string;
  image_url: string | null;
  prompt: string | null;
}

const fallbackBackgrounds = [
  { id: "studio", label: "Studio", image: bgStudio },
  { id: "street", label: "Street", image: bgStreet },
  { id: "beach", label: "Beach", image: bgBeach },
  { id: "luxury", label: "Luxury Interior", image: bgLuxury },
  { id: "nature", label: "Nature", image: bgNature },
  { id: "urban", label: "Urban Night", image: bgUrban },
  { id: "cafe", label: "Café", image: bgCafe },
  { id: "garden", label: "Garden", image: bgGarden },
  { id: "mountain", label: "Mountain", image: bgMountain },
  { id: "runway", label: "Runway", image: bgRunway },
  { id: "rooftop", label: "Rooftop", image: bgRooftop },
  { id: "art-gallery", label: "Art Gallery", image: bgGallery },
];

const BackgroundChanger = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedBg, setSelectedBg] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [dbStyles, setDbStyles] = useState<StyleOption[]>([]);
  const [loadingStyles, setLoadingStyles] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("clothing_styles")
        .select("id, name, image_url, prompt")
        .eq("is_active", true)
        .filter("tool_type", "eq", "background-changer")
        .order("created_at", { ascending: true });
      setDbStyles((data as StyleOption[]) || []);
      setLoadingStyles(false);
    };
    fetch();
  }, []);

  const useDb = dbStyles.length > 0;

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (!selectedBg) { toast.error("Please select a background"); return; }
    setGenerating(true);
    try {
      let bgLabel: string;
      let refImageUrl: string | undefined;

      if (useDb) {
        const style = dbStyles.find(s => s.id === selectedBg);
        bgLabel = style?.prompt || style?.name || selectedBg;
        refImageUrl = style?.image_url || undefined;
      } else {
        bgLabel = fallbackBackgrounds.find(b => b.id === selectedBg)?.label || selectedBg;
      }

      const images = await aiGenerate({
        tool: "background-changer",
        imageBase64: image,
        options: {
          background: bgLabel,
          ...(refImageUrl ? { referenceImage: refImageUrl } : {}),
        },
      });
      setResult(images[0] || null);
      if (images[0]) toast.success("Background changed!");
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
          <ImageIcon className="h-8 w-8 text-primary" />
          Background Changer
        </h1>
        <p className="mt-1 text-muted-foreground">Replace your photo's background with AI-powered presets.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="border-border">
            <CardHeader><CardTitle className="font-serif text-lg">Upload Photo</CardTitle></CardHeader>
            <CardContent>
              <ImageUploader
                onImageSelect={(_, preview) => { setImage(preview); setResult(null); }}
                currentImage={image}
                onClear={() => { setImage(null); setResult(null); }}
              />
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader><CardTitle className="font-serif text-lg">Select Background</CardTitle></CardHeader>
            <CardContent>
              {loadingStyles ? (
                <div className="flex justify-center py-6"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : useDb ? (
                <div className="grid grid-cols-3 gap-2">
                  {dbStyles.map(s => (
                    <button key={s.id} onClick={() => setSelectedBg(s.id)}
                      className={cn("flex flex-col items-center gap-1 rounded-lg border p-2 transition-all overflow-hidden",
                        selectedBg === s.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                      )}>
                      {s.image_url ? (
                        <img src={s.image_url} alt={s.name} className="w-full aspect-square rounded object-cover" />
                      ) : (
                        <div className="w-full aspect-square rounded bg-muted flex items-center justify-center text-lg">🖼️</div>
                      )}
                      <span className="text-xs font-medium text-foreground truncate w-full text-center">{s.name}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {fallbackBackgrounds.map(bg => (
                    <button key={bg.id} onClick={() => setSelectedBg(bg.id)}
                      className={cn("flex flex-col items-center gap-1 rounded-lg border p-2 transition-all overflow-hidden",
                        selectedBg === bg.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                      )}>
                      <img src={bg.image} alt={bg.label} className="w-full aspect-square rounded object-cover" />
                      <span className="text-xs font-medium text-foreground truncate w-full text-center">{bg.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating}>
            {generating ? <><Loader2 className="h-4 w-4 animate-spin" />Processing...</> : <><Sparkles className="h-4 w-4" />Change Background</>}
          </Button>
        </div>

        <Card className="border-border">
          <CardHeader><CardTitle className="font-serif text-lg">Result</CardTitle></CardHeader>
          <CardContent>
            {generating ? (
              <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl bg-muted">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground">Applying new background...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <img src={result} alt="Result" className="w-full aspect-[3/4] rounded-xl object-cover border border-border" />
                <Button variant="outline" className="w-full gap-2" onClick={() => { downloadImage(result!, "background-result.png"); toast.success("Download started!"); }}>
                  <Download className="h-4 w-4" />Download
                </Button>
              </div>
            ) : (
              <div className="flex aspect-[3/4] items-center justify-center rounded-xl border-2 border-dashed border-border">
                <p className="text-sm text-muted-foreground">Result appears here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BackgroundChanger;
