import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Edit, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface ClothingStyle {
  id: string;
  name: string;
  category: string;
  image_url: string | null;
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
  const [formActive, setFormActive] = useState(true);

  const fetchStyles = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("clothing_styles")
      .select("*")
      .order("created_at", { ascending: true });
    if (error) {
      toast.error("Failed to load styles");
    } else {
      setStyles(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStyles();
  }, []);

  const openAdd = () => {
    setEditingStyle(null);
    setFormName("");
    setFormCategory("Casual");
    setFormActive(true);
    setDialogOpen(true);
  };

  const openEdit = (style: ClothingStyle) => {
    setEditingStyle(style);
    setFormName(style.name);
    setFormCategory(style.category);
    setFormActive(style.is_active);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      toast.error("Style name is required");
      return;
    }
    setSaving(true);

    if (editingStyle) {
      const { error } = await supabase
        .from("clothing_styles")
        .update({ name: formName.trim(), category: formCategory, is_active: formActive, updated_at: new Date().toISOString() })
        .eq("id", editingStyle.id);
      if (error) toast.error("Failed to update style");
      else toast.success("Style updated");
    } else {
      const { error } = await supabase
        .from("clothing_styles")
        .insert({ name: formName.trim(), category: formCategory, is_active: formActive });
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
          <p className="mt-1 text-muted-foreground">Manage clothing styles and categories.</p>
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
            <Card key={style.id} className="border-border">
              <CardContent className="p-4">
                <div className="aspect-square rounded-lg bg-muted mb-3" />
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
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStyle ? "Edit Style" : "Add New Style"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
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
            <div className="flex items-center justify-between">
              <Label>Active</Label>
              <Switch checked={formActive} onCheckedChange={setFormActive} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingStyle ? "Save Changes" : "Add Style"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ContentManagement;
