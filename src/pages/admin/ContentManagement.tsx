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
import { supabase } from "@/integrations/supabase/client";

interface ClothingStyle {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
  prompt: string | null;
  is_active: boolean;
  tool_type: string;
}

const CATEGORIES = ["Casual", "Formal", "Ethnic", "Athletic", "Outerwear", "Streetwear", "Traditional"];

const TOOL_TYPES = [
  { value: "clothes-changer", label: "Clothes Changer" },
  { value: "background-changer", label: "Background Changer" },
  { value: "fashion-photoshoot", label: "Fashion Photoshoot" },
  { value: "image-generator", label: "Image Generator" },
  { value: "outfit-generator", label: "Outfit Generator" },
];

const ContentManagement = () => {
  const [styles, setStyles] = useState<ClothingStyle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [toolFilter, setToolFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStyle, setEditingStyle] = useState<ClothingStyle | null>(null);
  const [saving, setSaving] = useState(false);

  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Casual");
  const [formActive, setFormActive] = useState(false);
  const [formPrompt, setFormPrompt] = useState("");
  const [formToolType, setFormToolType] = useState("clothes-changer");

  const [generating, setGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchStyles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clothing_styles")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) toast.error("Failed to load styles");
    else setStyles((data as ClothingStyle[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchStyles(); }, []);

  const resetForm = () => {
    setFormName("");
    setFormCategory("Casual");
    setFormActive(false);
    setFormPrompt("");
    setFormToolType("clothes-changer");
    setPreviewImage(null);
  };

  const openAdd = () => { setEditingStyle(null); resetForm(); setDialogOpen(true); };

  const openEdit = (style: ClothingStyle) => {
    setEditingStyle(style);
    setFormName(style.name);
    setFormCategory(style.category);
    setFormActive(style.is_active);
    setFormPrompt(style.prompt || "");
    setFormToolType(style.tool_type || "clothes-changer");
    setPreviewImage(style.image_url || null);
    setDialogOpen(true);
  };

  const handleGenerate = async () => {
    if (!formPrompt.trim()) { toast.error("Enter a prompt"); return; }
    setGenerating(true);
    setPreviewImage(null);
    try {
      const { data, error } = await supabase.functions.invoke("generate-style-image", {
        body: { prompt: formPrompt.trim() },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      if (!data?.image) throw new Error("No image generated");
      setPreviewImage(data.image);
      toast.success("Image generated!");
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const uploadBase64ToStorage = async (base64: string, styleName: string): Promise<string | null> => {
    try {
      const base64Data = base64.replace(/^data:image\/\w+;base64,/, "");
      const byteString = atob(base64Data);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) ia[i] = byteString.charCodeAt(i);
      const blob = new Blob([ab], { type: "image/png" });
      const fileName = `${styleName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.png`;
      const { error } = await supabase.storage.from("style-images").upload(fileName, blob, { contentType: "image/png", upsert: true });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("style-images").getPublicUrl(fileName);
      return urlData.publicUrl;
    } catch (e) {
      console.error("Upload error:", e);
      return null;
    }
  };

  const handleSave = async () => {
    if (!formName.trim()) { toast.error("Style name is required"); return; }
    if (!previewImage && !editingStyle?.image_url) { toast.error("Generate an image first"); return; }
    setSaving(true);

    let imageUrl = editingStyle?.image_url || null;
    if (previewImage && previewImage.startsWith("data:")) {
      const uploaded = await uploadBase64ToStorage(previewImage, formName);
      if (!uploaded) { toast.error("Failed to upload image"); setSaving(false); return; }
      imageUrl = uploaded;
    } else if (previewImage) {
      imageUrl = previewImage;
    }

    const payload = {
      name: formName.trim(),
      category: formCategory,
      is_active: formActive,
      image_url: imageUrl,
      prompt: formPrompt.trim() || null,
      tool_type: formToolType,
      updated_at: new Date().toISOString(),
    };

    if (editingStyle) {
      const { error } = await supabase.from("clothing_styles").update(payload).eq("id", editingStyle.id);
      if (error) toast.error("Failed to update"); else toast.success("Style updated");
    } else {
      const { error } = await supabase.from("clothing_styles").insert(payload);
      if (error) toast.error("Failed to add"); else toast.success("Style added");
    }

    setSaving(false);
    setDialogOpen(false);
    fetchStyles();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    const { error } = await supabase.from("clothing_styles").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Deleted"); fetchStyles(); }
  };

  const toggleActive = async (style: ClothingStyle) => {
    const { error } = await supabase
      .from("clothing_styles")
      .update({ is_active: !style.is_active, updated_at: new Date().toISOString() })
      .eq("id", style.id);
    if (error) toast.error("Failed to update");
    else fetchStyles();
  };

  const allCategories = ["All", ...CATEGORIES];
  const allToolFilters = ["All", ...TOOL_TYPES.map(t => t.value)];
  const filtered = styles.filter(s => {
    if (filter !== "All" && s.category !== filter) return false;
    if (toolFilter !== "All" && s.tool_type !== toolFilter) return false;
    return true;
  });

  const getToolLabel = (val: string) => TOOL_TYPES.find(t => t.value === val)?.label || val;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Content Management</h1>
          <p className="mt-1 text-muted-foreground">Manage AI styles for all tools — generate, review, and approve.</p>
        </div>
        <Button className="gap-2" onClick={openAdd}><Plus className="h-4 w-4" /> Add Style</Button>
      </div>

      {/* Tool Filter */}
      <div className="space-y-3">
        <Label className="text-xs text-muted-foreground uppercase tracking-wider">Filter by Tool</Label>
        <div className="flex flex-wrap gap-2">
          {allToolFilters.map(t => (
            <Button key={t} variant={toolFilter === t ? "default" : "outline"} size="sm" onClick={() => setToolFilter(t)}>
              {t === "All" ? "All Tools" : getToolLabel(t)}
            </Button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {allCategories.map(cat => (
          <Button key={cat} variant={filter === cat ? "default" : "outline"} size="sm" onClick={() => setFilter(cat)}>
            {cat}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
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
                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => openEdit(style)}>
                      <Edit className="h-3 w-3" /> Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => handleDelete(style.id, style.name)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingStyle ? "Edit Style" : "Add New Style"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-6 md:grid-cols-2 py-2">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tool</Label>
                <Select value={formToolType} onValueChange={setFormToolType}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TOOL_TYPES.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Style Name</Label>
                <Input value={formName} onChange={e => setFormName(e.target.value)} placeholder="e.g. Bomber Jacket" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>AI Prompt</Label>
                <Textarea value={formPrompt} onChange={e => setFormPrompt(e.target.value)} placeholder="Describe the style in detail..." rows={3} />
              </div>
              <Button onClick={handleGenerate} disabled={generating || !formPrompt.trim()} className="w-full gap-2" variant="secondary">
                {generating ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</> : <><Sparkles className="h-4 w-4" /> Generate with AI</>}
              </Button>
              <div className="flex items-center justify-between pt-2">
                <Label>Approve & make visible</Label>
                <Switch checked={formActive} onCheckedChange={setFormActive} />
              </div>
            </div>
            <div className="space-y-3">
              <Label>Preview</Label>
              {generating ? (
                <div className="aspect-square rounded-lg bg-muted flex flex-col items-center justify-center">
                  <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  <p className="mt-3 text-sm text-muted-foreground">AI is generating...</p>
                </div>
              ) : previewImage ? (
                <div className="space-y-3">
                  <div className="aspect-square rounded-lg border border-border overflow-hidden">
                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={handleGenerate} disabled={generating}>
                      <RefreshCw className="h-3 w-3" /> Regenerate
                    </Button>
                    <Button variant="outline" size="sm" className="text-destructive" onClick={() => setPreviewImage(null)}>
                      <X className="h-3 w-3" /> Discard
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                  <p className="text-sm text-muted-foreground text-center px-4">Enter a prompt and generate an image</p>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !previewImage} className="gap-2">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Check className="h-4 w-4" />
              {formActive ? "Approve & Save" : "Save as Draft"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContentManagement;
