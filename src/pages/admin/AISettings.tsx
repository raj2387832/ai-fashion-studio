import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Save } from "lucide-react";

const providers = [
  { key: "openai_api_key", name: "OpenAI", description: "GPT models for text & image generation" },
  { key: "replicate_api_key", name: "Replicate", description: "VTON models like IDM-VTON" },
  { key: "stability_api_key", name: "Stability AI", description: "DreamStudio image generation" },
  { key: "huggingface_api_key", name: "Hugging Face", description: "Open-source model spaces" },
];

const AISettings = () => {
  const [settings, setSettings] = useState<Record<string, { value: string; enabled: boolean }>>({});
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("admin_settings").select("*").then(({ data }) => {
      if (data) {
        const map: Record<string, { value: string; enabled: boolean }> = {};
        data.forEach((s: any) => {
          map[s.setting_key] = { value: s.setting_value, enabled: s.is_enabled };
        });
        setSettings(map);
      }
    });
  }, []);

  const updateSetting = async (key: string, value?: string, enabled?: boolean) => {
    setSaving(key);
    const updates: any = { updated_at: new Date().toISOString() };
    if (value !== undefined) updates.setting_value = value;
    if (enabled !== undefined) updates.is_enabled = enabled;

    const { error } = await supabase.from("admin_settings").update(updates).eq("setting_key", key);
    setSaving(null);
    if (error) {
      toast.error(`Failed to update ${key}`);
    } else {
      setSettings((prev) => ({
        ...prev,
        [key]: {
          value: value !== undefined ? value : (prev[key]?.value || ""),
          enabled: enabled !== undefined ? enabled : (prev[key]?.enabled || false),
        },
      }));
      toast.success(`${key} updated`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">AI Provider Settings</h1>
        <p className="mt-1 text-muted-foreground">Configure AI API keys. Users will use these automatically — they cannot see or manage keys.</p>
      </div>

      <div className="space-y-4">
        {providers.map((p) => {
          const s = settings[p.key] || { value: "", enabled: false };
          return (
            <Card key={p.key} className="border-border">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary text-sm">
                      {p.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{p.name}</p>
                        {s.value && <Badge variant="outline" className="text-xs">Key Set</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{p.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={s.enabled}
                    onCheckedChange={(checked) => updateSetting(p.key, undefined, checked)}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showKeys[p.key] ? "text" : "password"}
                      placeholder={`Enter ${p.name} API Key`}
                      value={s.value}
                      onChange={(e) => setSettings((prev) => ({ ...prev, [p.key]: { ...prev[p.key], value: e.target.value } }))}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                      onClick={() => setShowKeys((prev) => ({ ...prev, [p.key]: !prev[p.key] }))}
                    >
                      {showKeys[p.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button
                    size="sm"
                    className="gap-1"
                    disabled={saving === p.key}
                    onClick={() => updateSetting(p.key, s.value)}
                  >
                    <Save className="h-3 w-3" />
                    {saving === p.key ? "Saving..." : "Save"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AISettings;
