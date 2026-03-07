import { useCallback, useState } from "react";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onImageSelect: (file: File, preview: string) => void;
  currentImage?: string | null;
  onClear?: () => void;
}

export const ImageUploader = ({ onImageSelect, currentImage, onClear }: ImageUploaderProps) => {
  const [dragActive, setDragActive] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      const reader = new FileReader();
      reader.onload = (e) => onImageSelect(file, e.target?.result as string);
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    },
    [handleFile]
  );

  if (currentImage) {
    return (
      <div className="relative rounded-xl border border-border overflow-hidden">
        <img src={currentImage} alt="Uploaded" className="w-full max-h-96 object-contain bg-muted" />
        {onClear && (
          <button
            onClick={onClear}
            className="absolute top-2 right-2 rounded-full bg-background/80 p-1.5 text-foreground hover:bg-background"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-colors cursor-pointer",
        dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
      )}
      onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
      onDragLeave={() => setDragActive(false)}
      onDrop={handleDrop}
      onClick={() => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0];
          if (file) handleFile(file);
        };
        input.click();
      }}
    >
      <Upload className="h-10 w-10 text-muted-foreground mb-4" />
      <p className="text-sm font-medium text-foreground">Drop your image here or click to upload</p>
      <p className="mt-1 text-xs text-muted-foreground">Supports JPG, PNG, WebP · Max 20MB</p>
    </div>
  );
};
