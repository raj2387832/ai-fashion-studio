import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Edit, Loader2, Sparkles, Check, X, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useDemo } from "@/contexts/DemoContext";

interface ClothingStyle {
  id: string; name: string; category: string; image_url: string | null;
  prompt: string | null; is_active: boolean; tool_type: string;
}

const TOOL_TYPES = [
  { value: "clothes-changer", label: "Clothes Changer" },
  { value: "hairstyle-changer", label: "Hairstyle Changer" },
  { value: "background-changer", label: "Background Changer" },
  { value: "fashion-photoshoot", label: "Fashion Photoshoot" },
  { value: "image-generator", label: "Image Generator" },
  { value: "outfit-generator", label: "Outfit Generator" },
];

const TOOL_CONFIG: Record<string, {
  categories: string[]; nameLabel: string; namePlaceholder: string;
  promptLabel: string; promptPlaceholder: string; promptHint: string;
}> = {
  "clothes-changer": {
    categories: ["Casual", "Formal", "Ethnic", "Athletic", "Outerwear", "Streetwear", "Traditional", "Anime"],
    nameLabel: "Clothing Name", namePlaceholder: "e.g. Bomber Jacket",
    promptLabel: "Clothing Description (AI Prompt)", promptPlaceholder: "A black leather bomber jacket...",
    promptHint: "Describe the clothing item in detail.",
  },
  "background-changer": {
    categories: ["Indoor", "Outdoor", "Urban", "Nature", "Studio", "Abstract"],
    nameLabel: "Background Name", namePlaceholder: "e.g. Tropical Beach",
    promptLabel: "Background Description (AI Prompt)", promptPlaceholder: "A tropical beach at sunset...",
    promptHint: "Describe the background scene in detail.",
  },
  "fashion-photoshoot": {
    categories: ["Editorial", "Commercial", "Street", "Glamour", "Artistic", "Vintage"],
    nameLabel: "Photoshoot Style Name", namePlaceholder: "e.g. Vogue Editorial",
    promptLabel: "Style Description (AI Prompt)", promptPlaceholder: "High-fashion editorial style...",
    promptHint: "Describe the photoshoot aesthetic.",
  },
  "image-generator": {
    categories: ["Fashion", "Portrait", "Conceptual", "Product", "Artistic", "Fantasy"],
    nameLabel: "Style Name", namePlaceholder: "e.g. Cyberpunk Portrait",
    promptLabel: "Style Description (AI Prompt)", promptPlaceholder: "Cyberpunk aesthetic...",
    promptHint: "Describe the image generation style.",
  },
  "outfit-generator": {
    categories: ["Casual", "Formal", "Party", "Workwear", "Sporty", "Bohemian", "Vintage"],
    nameLabel: "Outfit Style Name", namePlaceholder: "e.g. Business Casual",
    promptLabel: "Outfit Description (AI Prompt)", promptPlaceholder: "Smart business casual outfit...",
    promptHint: "Describe the complete outfit look.",
  },
  "hairstyle-changer": {
    categories: ["Classic", "Modern", "Trendy", "Anime"],
    nameLabel: "Hairstyle Name", namePlaceholder: "e.g. Textured Crop",
    promptLabel: "Hairstyle Description (AI Prompt)", promptPlaceholder: "A modern textured crop with...",
    promptHint: "Describe the hairstyle in detail: cut, length, texture, color.",
  },
};

const DEMO_STYLES: ClothingStyle[] = [
  { id: "ds1", name: "Classic Bomber Jacket", category: "Casual", image_url: null, prompt: "A classic black bomber jacket with ribbed collar", is_active: true, tool_type: "clothes-changer" },
  { id: "ds2", name: "Red Silk Dress", category: "Formal", image_url: null, prompt: "An elegant red silk dress with flowing skirt", is_active: true, tool_type: "clothes-changer" },
  { id: "ds3", name: "Tropical Beach", category: "Outdoor", image_url: null, prompt: "A tropical beach at golden hour with palm trees", is_active: true, tool_type: "background-changer" },
  { id: "ds4", name: "Luxury Penthouse", category: "Indoor", image_url: null, prompt: "Modern luxury penthouse with city skyline view", is_active: true, tool_type: "background-changer" },
];

function getAdminToken(): string | null {
  return localStorage.getItem("admin_session_token");
}

const getConfig = (toolType: string) => TOOL_CONFIG[toolType] || TOOL_CONFIG["clothes-changer"];

const ContentManagement = () => {
  const { isDemo } = useDemo();
  const [styles, setStyles] = useState<ClothingStyle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState("All");
  const [toolFilter, setToolFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStyle, setEditingStyle] = useState<ClothingStyle | null>(null);
  const [saving, setSaving] = useState(false);
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("");
  const [formActive, setFormActive] = useState(true);
  const [formPrompt, setFormPrompt] = useState("");
  const [formToolType, setFormToolType] = useState("clothes-changer");
  const [generating, setGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const config = getConfig(formToolType);

  const fetchStyles = async () => {
    if (isDemo) { setStyles(DEMO_STYLES); setLoading(false); setError(null); return; }
    setLoading(true);
    setError(null);
    try {
      const token = getAdminToken();
      if (!token) throw new Error("Not authenticated");
      const response = await fetch("/api/admin/styles", {
        headers: { "x-admin-token": token },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || `Server error (${response.status})`);
      }
      const data = await response.json();
      setStyles((data.styles || []) as ClothingStyle[]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load styles";
      setError(message);
      toast.error(message);
      setStyles([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchStyles(); }, [isDemo]);
  useEffect(() => {
    const cfg = getConfig(formToolType);
    if (!cfg.categories.includes(formCategory)) setFormCategory(cfg.categories[0] || "");
  }, [formToolType]);

  const resetForm = () => { setFormName(""); setFormCategory(getConfig("clothes-changer").categories[0]); setFormActive(true); setFormPrompt(""); setFormToolType("clothes-changer"); setPreviewImage(null); };
  const openAdd = () => { setEditingStyle(null); resetForm(); setDialogOpen(true); };
  const openEdit = (style: ClothingStyle) => {
    setEditingStyle(style); setFormName(style.name); setFormCategory(style.category);
    setFormActive(style.is_active); setFormPrompt(style.prompt || ""); setFormToolType(style.tool_type || "clothes-changer");
    setPreviewImage(style.image_url || null); setDialogOpen(true);
  };

  const handleGenerate = async () => {
    if (!formPrompt.trim()) { toast.error("Enter a prompt"); return; }
    setGenerating(true); setPreviewImage(null);
    try {
      const response = await fetch("/api/generate-style-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: formPrompt.trim(), toolType: formToolType }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Generation failed");
      if (data?.error) throw new Error(data.error);
      if (!data?.image) throw new Error("No image generated");
      setPreviewImage(data.image);
      toast.success("Image generated!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Generation failed";
      toast.error(message);
    } finally { setGenerating(false); }
  };

  const uploadImage = async (base64: string, styleName: string): Promise<string | null> => {
    try {
      const token = getAdminToken();
      const response = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { "x-admin-token": token } : {}) },
        body: JSON.stringify({
          fileData: base64,
          fileName: `${styleName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.png`,
        }),
      });
      const data = await response.json();
      return data.url || null;
    } catch { return null; }
  };

  const handleSave = async () => {
    if (!formName.trim()) { toast.error("Style name is required"); return; }
    if (!previewImage && !editingStyle?.image_url) { toast.error("Generate an image first"); return; }
    setSaving(true);
    const token = getAdminToken();
    let imageUrl = editingStyle?.image_url || null;
    if (previewImage && previewImage.startsWith("data:")) {
      const uploaded = await uploadImage(previewImage, formName);
      if (!uploaded) { toast.error("Failed to upload image"); setSaving(false); return; }
      imageUrl = uploaded;
    } else if (previewImage) { imageUrl = previewImage; }

    const payload = { name: formName.trim(), category: formCategory, is_active: formActive, image_url: imageUrl, prompt: formPrompt.trim() || null, tool_type: formToolType };

    try {
      const url = editingStyle ? `/api/admin/styles/${editingStyle.id}` : "/api/admin/styles";
      const method = editingStyle ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", ...(token ? { "x-admin-token": token } : {}) },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || "Failed");
      toast.success(editingStyle ? "Style updated!" : "Style added!");
      setSaving(false); setDialogOpen(false); fetchStyles();
      return;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to save";
      toast.error(message);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const token = getAdminToken();
    try {
      const response = await fetch(`/api/admin/styles/${id}`, {
        method: "DELETE",
        headers: token ? { "x-admin-token": token } : {},
      });
      if (!response.ok) throw new Error("Failed");
      toast.success("Deleted!"); fetchStyles();
    } catch { toast.error("Failed to delete"); }
  };

  const toggleActive = async (style: ClothingStyle) => {
    const token = getAdminToken();
    try {
      const response = await fetch(`/api/admin/styles/${style.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...(token ? { "x-admin-token": token } : {}) },
        body: JSON.stringify({ ...style, is_active: !style.is_active }),
      });
      if (!response.ok) throw new Error("Failed");
      fetchStyles();
    } catch { toast.error("Failed to update"); }
  };

  const activeCats = toolFilter !== "All" ? getConfig(toolFilter).categories : [...new Set(Object.values(TOOL_CONFIG).flatMap(c => c.categories))];
  const allCategories = ["All", ...activeCats];
  const allToolFilters = ["All", ...TOOL_TYPES.map(t => t.value)];
  const filtered = styles.filter(s => { if (filter !== "All" && s.category !== filter) return false; if (toolFilter !== "All" && s.tool_type !== toolFilter) return false; return true; });
  const getToolLabel = (val: string) => TOOL_TYPES.find(t => t.value === val)?.label || val;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Content Management</h1>
          <p className="mt-1 text-muted-foreground">Manage AI styles for all tools.</p>
        </div>
        <Button className="gap-2" onClick={openAdd}><Plus className="h-4 w-4" /> Add Style</Button>
      </div>

      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Filter by Tool</Label>
        <div className="flex flex-wrap gap-2">
          {allToolFilters.map(t => <Button key={t} variant={toolFilter === t ? "default" : "outline"} size="sm" onClick={() => { setToolFilter(t); setFilter("All"); }}>{t === "All" ? "All Tools" : getToolLabel(t)}</Button>)}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {allCategories.map(cat => <Button key={cat} variant={filter === cat ? "default" : "outline"} size="sm" onClick={() => setFilter(cat)}>{cat}</Button>)}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
      ) : error ? (
        <div className="py-12 text-center space-y-3">
          <p className="text-destructive">{error}</p>
          <Button variant="outline" onClick={fetchStyles}>Retry</Button>
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No styles found. Add one above!</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map(style => (
            <Card key={style.id} className="border-border overflow-hidden">
              <CardContent className="p-0">
                {style.image_url ? (
                  <img src={style.image_url} alt={style.name} className="aspect-square w-full object-cover" />
                ) : (
                  <div className="aspect-square w-full bg-muted flex items-center justify-center">
                    <span className="text-muted-foreground text-xs">No image</span>
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{style.name}</p>
                      <p className="text-xs text-muted-foreground">{style.category}</p>
                    </div>
                    <Badge variant={style.is_active ? "outline" : "secondary"} className="cursor-pointer" onClick={() => toggleActive(style)}>
                      {style.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </div>
                  <Badge variant="outline" className="mt-2 text-[10px]">{getToolLabel(style.tool_type)}</Badge>
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => openEdit(style)}><Edit className="h-3 w-3" /> Edit</Button>
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => handleDelete(style.id, style.name)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{editingStyle ? "Edit Style" : "Add New Style"}</DialogTitle></DialogHeader>
          <div className="grid gap-6 md:grid-cols-2 py-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tool Type</Label>
                <Select value={formToolType} onValueChange={setFormToolType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{TOOL_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent></Select>
              </div>
              <div className="space-y-2"><Label>{config.nameLabel}</Label><Input value={formName} onChange={e => setFormName(e.target.value)} placeholder={config.namePlaceholder} /></div>
              <div className="space-y-2"><Label>Category</Label><Select value={formCategory} onValueChange={setFormCategory}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{config.categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></div>
              <div className="space-y-2"><Label>{config.promptLabel}</Label><Textarea value={formPrompt} onChange={e => setFormPrompt(e.target.value)} placeholder={config.promptPlaceholder} rows={3} /><p className="text-[11px] text-muted-foreground">{config.promptHint}</p></div>
              <Button onClick={handleGenerate} disabled={generating || !formPrompt.trim()} className="w-full gap-2" variant="secondary">
                {generating ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : <><Sparkles className="h-4 w-4" /> Generate Preview</>}
              </Button>
              <div className="flex items-center justify-between pt-2"><Label>Approve & make visible</Label><Switch checked={formActive} onCheckedChange={setFormActive} /></div>
            </div>
            <div className="space-y-3">
              <Label>Preview</Label>
              {generating ? (
                <div className="aspect-square rounded-lg bg-muted flex flex-col items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /><p className="mt-3 text-sm text-muted-foreground">AI is generating...</p></div>
              ) : previewImage ? (
                <div className="space-y-3">
                  <div className="aspect-square rounded-lg border border-border overflow-hidden"><img src={previewImage} alt="Preview" className="w-full h-full object-cover" /></div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={() => setPreviewImage(null)}><X className="h-3 w-3" /> Clear</Button>
                    <Button size="sm" variant="outline" className="flex-1 gap-1" onClick={handleGenerate}><RefreshCw className="h-3 w-3" /> Regenerate</Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-square rounded-lg bg-muted flex items-center justify-center text-center p-4"><p className="text-sm text-muted-foreground">Write a prompt and click "Generate Preview" to see the AI-generated image.</p></div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving} className="gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {editingStyle ? "Update" : "Save"} Style
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContentManagement;
