import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { History, Download, Loader2, ImageIcon, Shirt, Palette, Camera, Image, Wand2, Eraser, Clock } from "lucide-react";
import { toast } from "sonner";
import { downloadImage } from "@/lib/download";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";

interface Generation {
  id: string;
  tool_name: string;
  output_url: string | null;
  status: string;
  created_at: string;
}

const TOOL_META: Record<string, { label: string; icon: typeof Shirt; color: string }> = {
  "clothes-changer": { label: "Clothes Changer", icon: Shirt, color: "bg-primary/10 text-primary" },
  "outfit-generator": { label: "Outfit Generator", icon: Palette, color: "bg-accent/10 text-accent" },
  "background-changer": { label: "Background Changer", icon: Image, color: "bg-blue-500/10 text-blue-500" },
  "fashion-photoshoot": { label: "Fashion Photoshoot", icon: Camera, color: "bg-purple-500/10 text-purple-500" },
  "image-generator": { label: "Image Generator", icon: Wand2, color: "bg-emerald-500/10 text-emerald-500" },
  "object-remover": { label: "Object Remover", icon: Eraser, color: "bg-rose-500/10 text-rose-500" },
};

const GenerationHistory = () => {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [loading, setLoading] = useState(true);
  const [toolFilter, setToolFilter] = useState("all");
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    const fetchGenerations = async () => {
      setLoading(true);
      let query = supabase
        .from("generations")
        .select("id, tool_name, output_url, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(100);

      if (toolFilter !== "all") {
        query = query.eq("tool_name", toolFilter);
      }

      const { data, error } = await query;
      if (error) toast.error("Failed to load history");
      else setGenerations((data as Generation[]) || []);
      setLoading(false);
    };
    fetchGenerations();
  }, [user, toolFilter]);

  const handleDownload = (url: string, toolName: string, index: number) => {
    downloadImage(url, `${toolName}-${index + 1}.png`);
    toast.success("Download started!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
            <History className="h-8 w-8 text-primary" />
            Generation History
          </h1>
          <p className="mt-1 text-muted-foreground">View and re-download all your past AI generations.</p>
        </div>
        <Select value={toolFilter} onValueChange={setToolFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by tool" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tools</SelectItem>
            {Object.entries(TOOL_META).map(([key, meta]) => (
              <SelectItem key={key} value={key}>{meta.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : generations.length === 0 ? (
        <Card className="border-border">
          <CardContent className="flex flex-col items-center justify-center py-20">
            <ImageIcon className="h-12 w-12 text-muted-foreground/40" />
            <p className="mt-4 text-lg font-medium text-foreground">No generations yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {toolFilter === "all"
                ? "Start using any AI tool to see your history here."
                : `No results found for this tool. Try a different filter.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">{generations.length} generation{generations.length !== 1 ? "s" : ""}</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {generations.map((gen, i) => {
              const meta = TOOL_META[gen.tool_name] || { label: gen.tool_name, icon: ImageIcon, color: "bg-muted text-muted-foreground" };
              const ToolIcon = meta.icon;
              return (
                <Card key={gen.id} className="border-border overflow-hidden group">
                  <CardContent className="p-0">
                    {gen.output_url ? (
                      <div className="relative">
                        <img
                          src={gen.output_url}
                          alt={`${meta.label} result`}
                          className="aspect-[3/4] w-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-3">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="gap-1"
                            onClick={() => handleDownload(gen.output_url!, gen.tool_name, i)}
                          >
                            <Download className="h-3 w-3" /> Download
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="aspect-[3/4] w-full bg-muted flex items-center justify-center">
                        <ImageIcon className="h-8 w-8 text-muted-foreground/30" />
                      </div>
                    )}
                    <div className="p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className={`gap-1 ${meta.color}`}>
                          <ToolIcon className="h-3 w-3" />
                          {meta.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {format(new Date(gen.created_at), "MMM d, yyyy · h:mm a")}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default GenerationHistory;
