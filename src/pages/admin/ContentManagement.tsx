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
}

const CATEGORIES = ["Casual", "Formal", "Ethnic", "Athletic", "Outerwear", "Streetwear", "Traditional"];

const ContentManagement = () => {
  const [styles, setStyles] = useState<ClothingStyle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingStyle, setEditingStyle] = useState<ClothingStyle | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Casual");
  const [formActive, setFormActive] = useState(false); // default hidden until approved
  const [formPrompt, setFormPrompt] = useState("");

  // AI generation state
  const [generating, setGenerating] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const fetchStyles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clothing_styles")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      toast.error("Failed to load styles");
    } else {
      setStyles((data as ClothingStyle[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStyles();
  }, []);

  const resetForm = () => {
    setFormName("");
    setFormCategory("Casual");
    setFormActive(false);
    setFormPrompt("");
    setPreviewImage(null);
  };

  const openAdd = () => {
    setEditingStyle(null);
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (style: ClothingStyle) => {
    setEditingStyle(style);
    setFormName(style.name);
    setFormCategory(style.category);
    setFormActive(style.is_active);
    setFormPrompt(style.prompt || "");
    setPreviewImage(style.image_url || null);
    setDialogOpen(true);
  };

  const handleGenerate = async () => {
    if (!formPrompt.trim()) {
      toast.error("Enter a prompt describing the clothing item");
      return;
    }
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
      toast.success("Image generated! Review and approve below.");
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
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: "image/png" });
      const fileName = `${styleName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.png`;

      const { error } = await supabase.storage
        .from("style-images")
        .upload(fileName, blob, { contentType: "image/png", upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage.from("style-images").getPublicUrl(fileName);
      return urlData.publicUrl;
    } catch (e) {
      console.error("Upload error:", e);
      return null;
    }
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      toast.error("Style name is required");
      return;
    }
    if (!previewImage && !editingStyle?.image_url) {
      toast.error("Generate and preview an image first");
      return;
    }
    setSaving(true);

    let imageUrl = editingStyle?.image_url || null;

    // If there's a new preview image (base64), upload it
    if (previewImage && previewImage.startsWith("data:")) {
      const uploaded = await uploadBase64ToStorage(previewImage, formName);
      if (!uploaded) {
        toast.error("Failed to upload image");
        setSaving(false);
        return;
      }
      imageUrl = uploaded;
    } else if (previewImage) {
      imageUrl = previewImage;
    }

    if (editingStyle) {
      const { error } = await supabase
        .from("clothing_styles")
        .update({
          name: formName.trim(),
          category: formCategory,
          is_active: formActive,
          image_url: imageUrl,
          prompt: formPrompt.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", editingStyle.id);
      if (error) toast.error("Failed to update style");
      else toast.success("Style updated");
    } else {
      const { error } = await supabase
        .from("clothing_styles")
        .insert({
          name: formName.trim(),
          category: formCategory,
          is_active: formActive,
          image_url: imageUrl,
          prompt: formPrompt.trim() || null,
        });
      if (error) toast.error("Failed to add style");
      else toast.success("Style added");
    }

    setSaving(false);
    setDialogOpen(false);
    fetchStyles();
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    const { error } = await supabase.from("clothing_styles").delete().eq("id", id);
    if (error) toast.error("Failed to delete style");
    else {
      toast.success("Style deleted");
      fetchStyles();
    }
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
  const filtered = filter === "All" ? styles : styles.filter((s) => s.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Content Management</h1>
          <p className="mt-1 text-muted-foreground">Generate AI clothing styles, review, and approve for users.</p>
        </div>
        <Button className="gap-2" onClick={openAdd}>
          <Plus className="h-4 w-4" /> Add Style
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {allCategories.map((cat) => (
          <Button key={cat} variant={filter === cat ? "default" : "outline"} size="sm" onClick={() => setFilter(cat)}>
            {cat}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No styles found. Add one above!</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((style) => (
            <Card key={style.id} className="border-border overflow-hidden">
              <CardContent className="p-0">
                {style.image_url ? (
                  <img
                    src={style.image_url}
                    alt={style.name}
                    className="aspect-square w-full object-cover"
                  />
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
                    <Badge
                      variant={style.is_active ? "outline" : "secondary"}
                      className="cursor-pointer"
                      onClick={() => toggleActive(style)}
                    >
                      {style.is_active ? "Active" : "Hidden"}
                    </Badge>
                  </div>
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
            {/* Left: Form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Style Name</Label>
                <Input value={formName} onChange={(e) => setFormName(e.target.value)} placeholder="e.g. Bomber Jacket" />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={formCategory} onValueChange={setFormCategory}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>AI Prompt</Label>
                <Textarea
                  value={formPrompt}
                  onChange={(e) => setFormPrompt(e.target.value)}
                  placeholder="Describe the clothing item in detail, e.g. 'A sleek black bomber jacket with gold zippers and ribbed cuffs'"
                  rows={3}
                />
              </div>
              <Button
                onClick={handleGenerate}
                disabled={generating || !formPrompt.trim()}
                className="w-full gap-2"
                variant="secondary"
              >
                {generating ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Generating...</>
                ) : (
                  <><Sparkles className="h-4 w-4" /> Generate with AI</>
                )}
              </Button>
              <div className="flex items-center justify-between pt-2">
                <Label>Approve & make visible to users</Label>
                <Switch checked={formActive} onCheckedChange={setFormActive} />
              </div>
            </div>

            {/* Right: Preview */}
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
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1"
                      onClick={handleGenerate}
                      disabled={generating}
                    >
                      <RefreshCw className="h-3 w-3" /> Regenerate
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive"
                      onClick={() => setPreviewImage(null)}
                    >
                      <X className="h-3 w-3" /> Discard
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-square rounded-lg border-2 border-dashed border-border flex items-center justify-center">
                  <p className="text-sm text-muted-foreground text-center px-4">
                    Enter a prompt and click "Generate with AI" to create a clothing image
                  </p>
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
