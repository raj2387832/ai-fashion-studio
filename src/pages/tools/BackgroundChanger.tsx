import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Image as ImageIcon, Loader2, Download, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";

const backgrounds = [
  { id: "studio", label: "Studio", color: "bg-muted" },
  { id: "street", label: "Street", color: "bg-secondary" },
  { id: "beach", label: "Beach", color: "bg-primary/10" },
  { id: "luxury", label: "Luxury Interior", color: "bg-accent/10" },
  { id: "nature", label: "Nature", color: "bg-muted" },
  { id: "urban", label: "Urban Night", color: "bg-secondary" },
];

const BackgroundChanger = () => {
  const [image, setImage] = useState<string | null>(null);
  const [selectedBg, setSelectedBg] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (!selectedBg) { toast.error("Please select a background"); return; }
    setGenerating(true);
    try {
      const images = await aiGenerate({
        tool: "background-changer",
        imageBase64: image,
        options: { background: backgrounds.find(b => b.id === selectedBg)?.label || selectedBg },
      });
      setResult(images[0] || image);
      toast.success("Background changed!");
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
            <CardHeader>
              <CardTitle className="font-serif text-lg">Upload Photo</CardTitle>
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
              <CardTitle className="font-serif text-lg">Select Background</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {backgrounds.map((bg) => (
                  <button
                    key={bg.id}
                    onClick={() => setSelectedBg(bg.id)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-lg border p-3 transition-all",
                      selectedBg === bg.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/30"
                    )}
                  >
                    <div className={cn("h-12 w-full rounded-md", bg.color)} />
                    <span className="text-xs font-medium text-foreground">{bg.label}</span>
                  </button>
                ))}
              </div>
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
                <p className="mt-4 text-sm text-muted-foreground">Removing background & applying new one...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <img src={result} alt="Result" className="w-full aspect-[3/4] rounded-xl object-cover border border-border" />
                <Button variant="outline" className="w-full gap-2" onClick={() => { downloadImage(result!, "background-result.png"); toast.success("Download started!"); }}><Download className="h-4 w-4" />Download</Button>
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
