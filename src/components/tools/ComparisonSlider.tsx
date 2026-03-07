import { useState, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";

interface ComparisonSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel?: string;
  afterLabel?: string;
}

export const ComparisonSlider = ({
  beforeImage,
  afterImage,
  beforeLabel = "Before",
  afterLabel = "After",
}: ComparisonSliderProps) => {
  const [position, setPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-xl border border-border cursor-col-resize select-none"
      onMouseDown={() => { dragging.current = true; }}
      onMouseUp={() => { dragging.current = false; }}
      onMouseLeave={() => { dragging.current = false; }}
      onMouseMove={(e) => { if (dragging.current) updatePosition(e.clientX); }}
      onTouchMove={(e) => updatePosition(e.touches[0].clientX)}
    >
      {/* After (full width background) */}
      <img src={afterImage} alt={afterLabel} className="w-full aspect-[3/4] object-cover" />

      {/* Before (clipped) */}
      <div className="absolute inset-0 overflow-hidden" style={{ width: `${position}%` }}>
        <img src={beforeImage} alt={beforeLabel} className="w-full aspect-[3/4] object-cover" style={{ width: `${containerRef.current?.offsetWidth}px` }} />
      </div>

      {/* Slider line */}
      <div className="absolute inset-y-0" style={{ left: `${position}%` }}>
        <div className="h-full w-0.5 bg-primary-foreground/80" />
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary-foreground/80 bg-background/60 backdrop-blur">
          <span className="text-xs font-bold text-foreground">↔</span>
        </div>
      </div>

      {/* Labels */}
      <span className="absolute top-3 left-3 rounded-full bg-background/70 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
        {beforeLabel}
      </span>
      <span className="absolute top-3 right-3 rounded-full bg-background/70 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur">
        {afterLabel}
      </span>
    </div>
  );
};
