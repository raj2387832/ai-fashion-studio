import { useState, useRef, useCallback, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ImageUploader } from "@/components/tools/ImageUploader";
import { Eraser, Loader2, Download, Sparkles, Undo2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { downloadImage } from "@/lib/download";
import { aiGenerate } from "@/lib/ai-generate";

const ObjectRemover = () => {
  const [image, setImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [brushSize, setBrushSize] = useState(30);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const setupCanvases = useCallback((imgSrc: string) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imgRef.current = img;
      const canvas = canvasRef.current;
      const maskCanvas = maskCanvasRef.current;
      if (!canvas || !maskCanvas) return;

      const maxDim = 2048;
      const scale = Math.min(maxDim / Math.max(img.width, img.height), 1);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      canvas.width = w;
      canvas.height = h;
      maskCanvas.width = w;
      maskCanvas.height = h;

      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, w, h);

      const maskCtx = maskCanvas.getContext("2d")!;
      maskCtx.fillStyle = "#000000";
      maskCtx.fillRect(0, 0, w, h);
    };
    img.src = imgSrc;
  }, []);

  useEffect(() => {
    if (image) setupCanvases(image);
  }, [image, setupCanvases]);

  const getPos = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: (touch.clientX - rect.left) * scaleX, y: (touch.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const getScaledBrushSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return brushSize;
    const rect = canvas.getBoundingClientRect();
    const scale = canvas.width / rect.width;
    return brushSize * scale;
  };

  const drawBrush = (x: number, y: number) => {
    const canvas = canvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!canvas || !maskCanvas) return;

    const scaledBrush = getScaledBrushSize();

    const ctx = canvas.getContext("2d")!;
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = "#ff0000";
    ctx.beginPath();
    ctx.arc(x, y, scaledBrush / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const maskCtx = maskCanvas.getContext("2d")!;
    maskCtx.fillStyle = "#ffffff";
    maskCtx.beginPath();
    maskCtx.arc(x, y, scaledBrush / 2, 0, Math.PI * 2);
    maskCtx.fill();

    setHasDrawn(true);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const { x, y } = getPos(e);
    drawBrush(x, y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    drawBrush(x, y);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getPos(e);
    drawBrush(x, y);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    drawBrush(x, y);
  };

  const handleEnd = () => setIsDrawing(false);

  const handleUndo = () => {
    if (!image) return;
    setupCanvases(image);
    setHasDrawn(false);
  };

  const getOverlayDataUrl = (): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    return canvas.toDataURL("image/png");
  };

  const getMaskDataUrl = (): string | null => {
    const maskCanvas = maskCanvasRef.current;
    if (!maskCanvas) return null;
    return maskCanvas.toDataURL("image/png");
  };

  const handleGenerate = async () => {
    if (!image) { toast.error("Please upload a photo first"); return; }
    if (!hasDrawn) { toast.error("Draw over the area you want to remove"); return; }

    setGenerating(true);
    try {
      const overlayDataUrl = getOverlayDataUrl();
      const maskDataUrl = getMaskDataUrl();
      const images = await aiGenerate({
        tool: "object-remover",
        imageBase64: image,
        options: { overlayBase64: overlayDataUrl, maskBase64: maskDataUrl },
      });
      setResult(images[0] || null);
      if (images[0]) toast.success("Object removed successfully!");
      else toast.error("No image generated. Try again.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <Eraser className="h-8 w-8 text-primary" />
          Object Remover
        </h1>
        <p className="mt-1 text-muted-foreground">
          Draw over any person or object to remove it from your photo.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {!image ? (
            <Card className="border-border">
              <CardHeader><CardTitle className="font-serif text-lg">Upload Photo</CardTitle></CardHeader>
              <CardContent>
                <ImageUploader
                  onImageSelect={(_, preview) => { setImage(preview); setResult(null); setHasDrawn(false); }}
                  currentImage={image}
                  onClear={() => { setImage(null); setResult(null); setHasDrawn(false); }}
                />
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-serif text-lg">Draw to Remove</CardTitle>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="gap-1.5" onClick={handleUndo}>
                        <Undo2 className="h-3.5 w-3.5" /> Reset Mask
                      </Button>
                      <Button variant="outline" size="sm" className="gap-1.5" onClick={() => { setImage(null); setResult(null); setHasDrawn(false); }}>
                        <RotateCcw className="h-3.5 w-3.5" /> New Photo
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-muted-foreground whitespace-nowrap">Brush Size</span>
                    <Slider
                      value={[brushSize]}
                      onValueChange={([v]) => setBrushSize(v)}
                      min={10}
                      max={80}
                      step={2}
                      className="flex-1"
                    />
                    <span className="text-sm font-mono text-muted-foreground w-8 text-right">{brushSize}</span>
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Paint over the person or object you want removed. The red overlay marks the removal area.
                  </p>

                  <div ref={containerRef} className="relative rounded-xl overflow-hidden border border-border cursor-crosshair">
                    <canvas
                      ref={canvasRef}
                      className="w-full block"
                      onMouseDown={handleMouseDown}
                      onMouseMove={handleMouseMove}
                      onMouseUp={handleEnd}
                      onMouseLeave={handleEnd}
                      onTouchStart={handleTouchStart}
                      onTouchMove={handleTouchMove}
                      onTouchEnd={handleEnd}
                    />
                    {/* Hidden mask canvas */}
                    <canvas ref={maskCanvasRef} className="hidden" />
                  </div>
                </CardContent>
              </Card>

              <Button onClick={handleGenerate} className="w-full gap-2" size="lg" disabled={generating || !hasDrawn}>
                {generating ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Removing...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Remove Object</>
                )}
              </Button>
            </>
          )}
        </div>

        <Card className="border-border">
          <CardHeader><CardTitle className="font-serif text-lg">Result</CardTitle></CardHeader>
          <CardContent>
            {generating ? (
              <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl bg-muted">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-sm text-muted-foreground">AI is removing the selected area...</p>
              </div>
            ) : result ? (
              <div className="space-y-4">
                <img src={result} alt="Result" className="w-full rounded-xl object-contain border border-border" />
                <Button variant="outline" className="w-full gap-2" onClick={() => { downloadImage(result!, "object-removed.png"); toast.success("Download started!"); }}>
                  <Download className="h-4 w-4" /> Download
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

export default ObjectRemover;
