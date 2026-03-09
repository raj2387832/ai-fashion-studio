import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Wand2, Loader2, Download, Sparkles, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";
import { supabase } from "@/integrations/supabase/client";

type Mode = "text-to-image" | "style-transfer";

interface StyleOption {
  id: string;
  name: string;
  image_url: string | null;
  prompt: string | null;
}

const fallbackPresets = [
  { id: "pop-art", label: "Pop Art", description: "Bold colors, comic style" },
  { id: "watercolor", label: "Watercolor", description: "Soft, painterly finish" },
  { id: "cyberpunk", label: "Cyberpunk", description: "Neon, futuristic vibes" },
  { id: "vintage", label: "Vintage Film", description: "Retro grain & tones" },
  { id: "anime", label: "Anime", description: "Japanese animation style" },
  { id: "oil-painting", label: "Oil Painting", description: "Classic fine art feel" },
];

const ImageGenerator = () => {
  const [mode, setMode] = useState<Mode>("text-to-image");
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState("pop-art");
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
        .filter("tool_type", "eq", "image-generator")
        .order("created_at", { ascending: true });
      setDbStyles((data as StyleOption[]) || []);
      setLoadingStyles(false);
    };
    fetch();
  }, []);

  const useDb = dbStyles.length > 0;

  const handleGenerate = async () => {
    if (mode === "text-to-image" && !prompt.trim()) {
      toast.error("Enter a prompt");
      return;
    }
    if (mode === "style-transfer" && !image) {
      toast.error("Upload a photo first");
      return;
    }

    setGenerating(true);
    try {
      let styleLabel: string;
      let refImageUrl: string | undefined;

      if (mode === "style-transfer" && useDb) {
        const s = dbStyles.find((s) => s.id === selectedStyle);
        styleLabel = s?.prompt || s?.name || selectedStyle;
        refImageUrl = s?.image_url || undefined;
      } else if (mode === "style-transfer") {
        const preset = fallbackPresets.find((s) => s.id === selectedStyle);
        styleLabel = preset?.label || selectedStyle;
      } else {
        styleLabel = prompt;
      }

      const images = await aiGenerate({
        tool: mode === "text-to-image" ? "outfit-generator" : "fashion-photoshoot",
        imageBase64: mode === "style-transfer" ? image! : "",
        options:
          mode === "text-to-image"
            ? { clothingType: prompt }
            : {
                style: styleLabel,
                ...(refImageUrl ? { referenceImage: refImageUrl } : {}),
              },
      });
      setResults(images.filter(Boolean));
      if (images.length > 0) toast.success("Image generated!");
      else toast.error("No image generated, try a different prompt.");
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="editorial-label">AI-Powered</span>
        <h1 className="editorial-heading text-4xl md:text-5xl text-foreground mt-2">Image Generator</h1>
        <p className="mt-3 text-muted-foreground max-w-xl">
          Create stunning fashion imagery from text prompts or transform photos with artistic styles.
        </p>
        <div className="tool-badge mt-4">
          <Sparkles className="h-3 w-3" /> Powered by Our AI
        </div>
      </div>

      <div className="flex gap-1 p-1 rounded-lg bg-muted w-fit">
        <button
          onClick={() => {
            setMode("text-to-image");
            setResults([]);
          }}
          className={cn(
            "px-5 py-2.5 rounded-md text-sm font-display font-medium transition-all",
            mode === "text-to-image"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Wand2 className="h-4 w-4 inline mr-2" />
          Text to Image
        </button>
        <button
          onClick={() => {
            setMode("style-transfer");
            setResults([]);
          }}
          className={cn(
            "px-5 py-2.5 rounded-md text-sm font-display font-medium transition-all",
            mode === "style-transfer"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Sparkles className="h-4 w-4 inline mr-2" />
          Style Transfer
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2 space-y-6">
          {mode === "text-to-image" ? (
            <Card className="editorial-card">
              <CardHeader>
                <CardTitle className="font-serif text-lg">Describe Your Vision</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A model wearing a flowing emerald silk gown, standing in a sunlit garden..."
                  rows={5}
                  className="resize-none"
                />
                <div className="flex flex-wrap gap-2">
                  {["Fashion editorial", "Street style", "Haute couture", "Minimalist"].map((q) => (
                    <button
                      key={q}
                      onClick={() => setPrompt(q + " fashion photograph, professional lighting, high detail")}
                      className="text-xs px-3 py-1.5 rounded-full border border-border text-muted-foreground hover:border-primary/40 hover:text-foreground transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="editorial-card">
                <CardHeader>
                  <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
                </CardHeader>
                <CardContent>
                  <ImageUploader
                    onImageSelect={(_, preview) => {
                      setImage(preview);
                      setResults([]);
                    }}
                    currentImage={image}
                    onClear={() => {
                      setImage(null);
                      setResults([]);
                    }}
                  />
                </CardContent>
              </Card>
              <Card className="editorial-card">
                <CardHeader>
                  <CardTitle className="font-serif text-lg">Choose Style</CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingStyles ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                    </div>
                  ) : useDb ? (
                    <div className="grid grid-cols-2 gap-2">
                      {dbStyles.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedStyle(s.id)}
                          className={cn(
                            "text-left rounded-lg border p-2 transition-all overflow-hidden",
                            selectedStyle === s.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/30",
                          )}
                        >
                          {s.image_url && (
                            <img
                              src={s.image_url}
                              alt={s.name}
                              className="w-full aspect-square rounded object-cover mb-1"
                            />
                          )}
                          <p className="text-sm font-medium text-foreground">{s.name}</p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      {fallbackPresets.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => setSelectedStyle(s.id)}
                          className={cn(
                            "text-left rounded-lg border p-3 transition-all",
                            selectedStyle === s.id
                              ? "border-primary bg-primary/5"
                              : "border-border hover:border-primary/30",
                          )}
                        >
                          <p className="text-sm font-medium text-foreground">{s.label}</p>
                          <p className="text-xs text-muted-foreground">{s.description}</p>
                        </button>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}

          <Button onClick={handleGenerate} className="w-full gap-2 h-12 text-base" size="lg" disabled={generating}>
            {generating ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" /> Generate <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>

        <div className="lg:col-span-3">
          <span className="editorial-label mb-3 block">Output</span>
          {generating ? (
            <div className="aspect-square max-h-[600px] rounded-lg bg-muted flex flex-col items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="mt-4 text-sm text-muted-foreground font-display">Creating your image...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-4">
              {results.map((img, i) => (
                <div key={i} className="group relative overflow-hidden rounded-lg border border-border">
                  <img src={img} alt={`Generated ${i + 1}`} className="w-full object-cover" />
                  <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="gap-2"
                      onClick={() => {
                        downloadImage(img, `generated-${i + 1}.png`);
                        toast.success("Download started!");
                      }}
                    >
                      <Download className="h-4 w-4" /> Download HD
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="aspect-square max-h-[600px] rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center gap-3">
              <Wand2 className="h-10 w-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">Your generated image will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
