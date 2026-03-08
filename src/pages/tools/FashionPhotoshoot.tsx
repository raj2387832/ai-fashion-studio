import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Camera, Loader2, Download, Sparkles, Sun, Lightbulb, Sunset, Zap, CloudRain } from "lucide-react";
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

const fallbackStyles = [
  { id: "editorial", label: "Editorial", desc: "High-fashion magazine look" },
  { id: "catalog", label: "Catalog", desc: "Clean, commercial product shots" },
  { id: "streetstyle", label: "Street Style", desc: "Urban & candid vibes" },
  { id: "glamour", label: "Glamour", desc: "Dramatic & luxurious" },
  { id: "avant-garde", label: "Avant-Garde", desc: "Bold, experimental art" },
  { id: "minimalist", label: "Minimalist", desc: "Clean lines, subtle tones" },
];

const poseOptions = [
  { id: "standing", label: "Standing", desc: "Classic upright pose" },
  { id: "walking", label: "Walking", desc: "Dynamic motion shot" },
  { id: "sitting", label: "Sitting", desc: "Relaxed seated pose" },
  { id: "leaning", label: "Leaning", desc: "Casual leaning pose" },
  { id: "dramatic", label: "Dramatic", desc: "Bold expressive pose" },
  { id: "candid", label: "Candid", desc: "Natural, unposed look" },
];

const lightingPresets = [
  { id: "golden-hour", label: "Golden Hour", icon: Sunset, desc: "Warm sunset glow" },
  { id: "studio-flash", label: "Studio Flash", icon: Zap, desc: "Crisp, professional" },
  { id: "natural", label: "Natural Light", icon: Sun, desc: "Soft window light" },
  { id: "moody", label: "Moody", icon: CloudRain, desc: "Dark, dramatic shadows" },
  { id: "neon", label: "Neon Glow", icon: Lightbulb, desc: "Colorful city lights" },
];

const FashionPhotoshoot = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>("editorial");
  const [selectedPose, setSelectedPose] = useState("standing");
  const [selectedLighting, setSelectedLighting] = useState("golden-hour");
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState<string[]>([]);
  const [dbStyles, setDbStyles] = useState<StyleOption[]>([]);
  const [loadingStyles, setLoadingStyles] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase
        .from("clothing_styles")
        .select("id, name, image_url, prompt")
        .eq("is_active", true)
        .filter("tool_type", "eq", "fashion-photoshoot")
        .order("created_at", { ascending: true });
      setDbStyles((data as StyleOption[]) || []);
      setLoadingStyles(false);
    };
    fetch();
  }, []);

  const useDb = dbStyles.length > 0;

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    setGenerating(true);
    try {
      let styleLabel: string;
      let refImageUrl: string | undefined;

      if (useDb) {
        const s = dbStyles.find(s => s.id === selectedStyle);
        styleLabel = s?.prompt || s?.name || selectedStyle;
        refImageUrl = s?.image_url || undefined;
      } else {
        styleLabel = fallbackStyles.find(s => s.id === selectedStyle)?.label || selectedStyle;
      }

      const pose = poseOptions.find(p => p.id === selectedPose)?.label || selectedPose;
      const lighting = lightingPresets.find(l => l.id === selectedLighting)?.label || selectedLighting;

      const allImages: string[] = [];
      for (let i = 0; i < 2; i++) {
        const images = await aiGenerate({
          tool: "fashion-photoshoot",
          imageBase64: image,
          options: {
            style: `${styleLabel} fashion photoshoot with ${pose} pose and ${lighting} lighting`,
            ...(refImageUrl ? { referenceImage: refImageUrl } : {}),
          },
        });
        allImages.push(...images);
      }
      setResults(allImages.filter(Boolean));
      if (allImages.length > 0) toast.success("Photoshoot generated!");
      else toast.error("No images generated. Try again.");
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="editorial-label">Professional</span>
        <h1 className="editorial-heading text-4xl md:text-5xl text-foreground mt-2">Fashion Photoshoot</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">Transform casual photos into stunning editorial fashion shoots.</p>
        <div className="tool-badge mt-4"><Camera className="h-3 w-3" /> Powered by Lovable AI</div>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-5">
          <Card className="editorial-card">
            <CardHeader><CardTitle className="font-serif text-lg">Upload Photo</CardTitle></CardHeader>
            <CardContent>
              <ImageUploader
                onImageSelect={(_, preview) => { setImage(preview); setResults([]); }}
                currentImage={image}
                onClear={() => { setImage(null); setResults([]); }}
              />
            </CardContent>
          </Card>

          <Card className="editorial-card">
            <CardHeader>
              <span className="editorial-label">Step 1</span>
              <CardTitle className="font-serif text-lg mt-1">Photoshoot Style</CardTitle>
            </CardHeader>
            <CardContent>
              {loadingStyles ? (
                <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
              ) : useDb ? (
                <div className="grid grid-cols-2 gap-2">
                  {dbStyles.map(s => (
                    <button key={s.id} onClick={() => setSelectedStyle(s.id)}
                      className={cn("text-left rounded-lg border p-2 transition-all overflow-hidden",
                        selectedStyle === s.id ? "border-primary bg-primary/5 glow-primary" : "border-border hover:border-primary/30"
                      )}>
                      {s.image_url && <img src={s.image_url} alt={s.name} className="w-full aspect-video rounded object-cover mb-1" />}
                      <p className="text-sm font-medium text-foreground">{s.name}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {fallbackStyles.map(s => (
                    <button key={s.id} onClick={() => setSelectedStyle(s.id)}
                      className={cn("text-left rounded-lg border p-3 transition-all",
                        selectedStyle === s.id ? "border-primary bg-primary/5 glow-primary" : "border-border hover:border-primary/30"
                      )}>
                      <p className="text-sm font-medium text-foreground">{s.label}</p>
                      <p className="text-[11px] text-muted-foreground">{s.desc}</p>
                    </button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="editorial-card">
            <CardHeader>
              <span className="editorial-label">Step 2</span>
              <CardTitle className="font-serif text-lg mt-1">Pose Suggestion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {poseOptions.map(p => (
                  <button key={p.id} onClick={() => setSelectedPose(p.id)}
                    className={cn("rounded-lg border p-2.5 text-center transition-all",
                      selectedPose === p.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                    )}>
                    <p className="text-xs font-medium text-foreground">{p.label}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{p.desc}</p>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="editorial-card">
            <CardHeader>
              <span className="editorial-label">Step 3</span>
              <CardTitle className="font-serif text-lg mt-1">Lighting Preset</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lightingPresets.map(l => {
                  const Icon = l.icon;
                  return (
                    <button key={l.id} onClick={() => setSelectedLighting(l.id)}
                      className={cn("w-full flex items-center gap-3 rounded-lg border p-3 transition-all text-left",
                        selectedLighting === l.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                      )}>
                      <Icon className={cn("h-4 w-4 shrink-0", selectedLighting === l.id ? "text-primary" : "text-muted-foreground")} />
                      <div>
                        <p className="text-sm font-medium text-foreground">{l.label}</p>
                        <p className="text-[11px] text-muted-foreground">{l.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleGenerate} className="w-full gap-2 h-12 text-base" size="lg" disabled={generating}>
            {generating ? <><Loader2 className="h-5 w-5 animate-spin" /> Creating photoshoot...</> : <><Sparkles className="h-5 w-5" /> Generate Photoshoot</>}
          </Button>
        </div>

        <div className="lg:col-span-3">
          <span className="editorial-label mb-3 block">Photoshoot Results</span>
          {generating ? (
            <div className="grid grid-cols-2 gap-3">
              {Array(2).fill(0).map((_, i) => (
                <div key={i} className="aspect-[3/4] rounded-lg bg-muted flex items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-primary/40" />
                </div>
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {results.map((img, i) => (
                <div key={i} className="group relative overflow-hidden rounded-lg border border-border">
                  <img src={img} alt={`Shot ${i + 1}`} className="aspect-[3/4] w-full object-cover" />
                  <div className="absolute top-3 left-3">
                    <span className="bg-background/80 backdrop-blur-sm text-foreground text-[10px] font-display uppercase tracking-wider px-2 py-1 rounded">Shot {i + 1}</span>
                  </div>
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4">
                    <Button size="sm" variant="secondary" className="gap-2" onClick={() => { downloadImage(img, `photoshoot-${i + 1}.png`); toast.success("Download started!"); }}>
                      <Download className="h-3 w-3" /> Download HD
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="aspect-[4/3] rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-3">
              <Camera className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Upload a photo and generate your photoshoot</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FashionPhotoshoot;
