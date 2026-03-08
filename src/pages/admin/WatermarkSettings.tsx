import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Save, Droplets, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const POSITIONS = [
  { value: "center", label: "Center" },
  { value: "bottom-right", label: "Bottom Right" },
  { value: "bottom-left", label: "Bottom Left" },
  { value: "bottom-center", label: "Bottom Center" },
  { value: "top-right", label: "Top Right" },
  { value: "diagonal", label: "Diagonal (Repeated)" },
];

const WatermarkSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [text, setText] = useState("Upgrade to Pro");
  const [logoUrl, setLogoUrl] = useState("");
  const [opacity, setOpacity] = useState(40);
  const [position, setPosition] = useState("bottom-right");
  const [fontSize, setFontSize] = useState(24);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from("admin_settings")
        .select("setting_key, setting_value, is_enabled")
        .in("setting_key", [
          "watermark_enabled", "watermark_text", "watermark_logo_url",
          "watermark_opacity", "watermark_position", "watermark_font_size",
        ]);

      if (data) {
        for (const row of data) {
          switch (row.setting_key) {
            case "watermark_enabled": setEnabled(row.is_enabled); break;
            case "watermark_text": setText(row.setting_value || "Upgrade to Pro"); break;
            case "watermark_logo_url": setLogoUrl(row.setting_value || ""); break;
            case "watermark_opacity": setOpacity(Number(row.setting_value) || 40); break;
            case "watermark_position": setPosition(row.setting_value || "bottom-right"); break;
            case "watermark_font_size": setFontSize(Number(row.setting_value) || 24); break;
          }
        }
      }
      setLoading(false);
    };
    fetchSettings();
  }, []);

  const upsertSetting = async (key: string, value: string, isEnabled?: boolean) => {
    const payload: any = {
      setting_key: key,
      setting_value: value,
      updated_at: new Date().toISOString(),
    };
    if (isEnabled !== undefined) payload.is_enabled = isEnabled;

    const { data: existing } = await supabase
      .from("admin_settings")
      .select("id")
      .eq("setting_key", key)
      .maybeSingle();

    if (existing) {
      await supabase.from("admin_settings").update(payload).eq("setting_key", key);
    } else {
      await supabase.from("admin_settings").insert(payload);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await Promise.all([
        upsertSetting("watermark_enabled", String(enabled), enabled),
        upsertSetting("watermark_text", text),
        upsertSetting("watermark_logo_url", logoUrl),
        upsertSetting("watermark_opacity", String(opacity)),
        upsertSetting("watermark_position", position),
        upsertSetting("watermark_font_size", String(fontSize)),
      ]);
      toast.success("Watermark settings saved!");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fileName = `watermark-logo-${Date.now()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("style-images").upload(fileName, file, { contentType: file.type, upsert: true });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from("style-images").getPublicUrl(fileName);
      setLogoUrl(urlData.publicUrl);
      toast.success("Logo uploaded!");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <Droplets className="h-8 w-8 text-primary" />
          Watermark Settings
        </h1>
        <p className="mt-1 text-muted-foreground">
          Configure watermark applied to free plan generated images.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">General</CardTitle>
              <CardDescription>Enable or disable watermark for free plan users.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Enable Watermark</Label>
                <Switch checked={enabled} onCheckedChange={setEnabled} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Text</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Watermark Text</Label>
                <Input value={text} onChange={e => setText(e.target.value)} placeholder="e.g. Upgrade to Pro" />
              </div>
              <div className="space-y-2">
                <Label>Font Size: {fontSize}px</Label>
                <Slider value={[fontSize]} onValueChange={v => setFontSize(v[0])} min={12} max={72} step={2} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Logo</CardTitle>
              <CardDescription>Optional logo displayed alongside watermark text.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {logoUrl && (
                <div className="flex items-center gap-4">
                  <img src={logoUrl} alt="Watermark logo" className="h-12 w-12 rounded border border-border object-contain bg-muted p-1" />
                  <Button variant="outline" size="sm" onClick={() => setLogoUrl("")}>Remove</Button>
                </div>
              )}
              <div>
                <Label htmlFor="logo-upload" className="cursor-pointer">
                  <div className="flex items-center gap-2 rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground hover:border-primary/50 transition-colors">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    {uploading ? "Uploading..." : "Upload Logo Image"}
                  </div>
                </Label>
                <input id="logo-upload" type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} disabled={uploading} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader>
              <CardTitle className="font-serif text-lg">Appearance</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Opacity: {opacity}%</Label>
                <Slider value={[opacity]} onValueChange={v => setOpacity(v[0])} min={10} max={100} step={5} />
              </div>
              <div className="space-y-2">
                <Label>Position</Label>
                <Select value={position} onValueChange={setPosition}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {POSITIONS.map(p => <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} disabled={saving} className="w-full gap-2" size="lg">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </Button>
        </div>

        {/* Preview */}
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Preview</CardTitle>
            <CardDescription>How the watermark will appear on generated images.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[3/4] rounded-xl bg-gradient-to-br from-muted to-muted/50 overflow-hidden border border-border">
              {/* Mock image placeholder */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-muted-foreground text-sm">Sample Image</span>
              </div>

              {enabled && (
                <div
                  className={`absolute flex items-center gap-2 pointer-events-none ${
                    position === "center" ? "inset-0 justify-center items-center" :
                    position === "bottom-right" ? "bottom-4 right-4" :
                    position === "bottom-left" ? "bottom-4 left-4" :
                    position === "bottom-center" ? "bottom-4 left-0 right-0 justify-center" :
                    position === "top-right" ? "top-4 right-4" :
                    position === "diagonal" ? "inset-0 justify-center items-center -rotate-45" : "bottom-4 right-4"
                  }`}
                  style={{ opacity: opacity / 100 }}
                >
                  {logoUrl && (
                    <img src={logoUrl} alt="Logo" className="h-8 w-8 object-contain" />
                  )}
                  <span
                    className="font-bold text-foreground drop-shadow-lg"
                    style={{ fontSize: `${Math.min(fontSize, 32)}px` }}
                  >
                    {text}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WatermarkSettings;
