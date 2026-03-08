import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Save, Info, Sparkles } from "lucide-react";

const providers = [
  {
    key: "openai_api_key",
    name: "OpenAI",
    description: "GPT & DALL·E models for text & image generation",
    usedBy: ["Image Generator (Text-to-Image)", "Smart Style Suggestions"],
    docsUrl: "https://platform.openai.com/api-keys",
    badge: "Optional",
  },
  {
    key: "replicate_api_key",
    name: "Replicate",
    description: "Virtual try-on models (IDM-VTON, OOTDiffusion)",
    usedBy: ["Clothes Changer", "Outfit Generator"],
    docsUrl: "https://replicate.com/account/api-tokens",
    badge: "Recommended",
  },
  {
    key: "stability_api_key",
    name: "Stability AI",
    description: "Stable Diffusion for high-quality image generation",
    usedBy: ["Background Changer", "Image Generator (Style Transfer)"],
    docsUrl: "https://platform.stability.ai/account/keys",
    badge: "Optional",
  },
  {
    key: "huggingface_api_key",
    name: "Hugging Face",
    description: "Open-source model inference API",
    usedBy: ["Fashion Photoshoot", "All tools (fallback)"],
    docsUrl: "https://huggingface.co/settings/tokens",
    badge: "Optional",
  },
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
      toast.success("Setting updated");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">AI Provider Settings</h1>
        <p className="mt-1 text-muted-foreground">Configure API keys for AI-powered tools. Users cannot see or access these keys.</p>
      </div>

      {/* Built-in AI Info */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="flex gap-4 p-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Built-in AI (No Key Required)</p>
            <p className="text-sm text-muted-foreground mt-1">
              All tools work out of the box using the built-in Lovable AI integration. External API keys below are <strong>optional</strong> — configure them only if you want to use a specific provider for better quality or higher limits.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Tool → Provider Reference */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle className="font-serif text-lg">API Provider Reference</CardTitle>
          </div>
          <CardDescription>Which provider powers which tool when external keys are configured.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Tool</th>
                  <th className="text-left py-2 pr-4 font-medium text-muted-foreground">Recommended Provider</th>
                  <th className="text-left py-2 font-medium text-muted-foreground">Fallback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-foreground">Clothes Changer</td>
                  <td className="py-2.5 pr-4"><Badge variant="outline">Replicate</Badge></td>
                  <td className="py-2.5 text-muted-foreground">Built-in AI</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-foreground">Outfit Generator</td>
                  <td className="py-2.5 pr-4"><Badge variant="outline">Replicate</Badge></td>
                  <td className="py-2.5 text-muted-foreground">Built-in AI</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-foreground">Background Changer</td>
                  <td className="py-2.5 pr-4"><Badge variant="outline">Stability AI</Badge></td>
                  <td className="py-2.5 text-muted-foreground">Built-in AI</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-foreground">Fashion Photoshoot</td>
                  <td className="py-2.5 pr-4"><Badge variant="outline">Hugging Face</Badge></td>
                  <td className="py-2.5 text-muted-foreground">Built-in AI</td>
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 font-medium text-foreground">Image Generator</td>
                  <td className="py-2.5 pr-4"><Badge variant="outline">OpenAI / Stability</Badge></td>
                  <td className="py-2.5 text-muted-foreground">Built-in AI</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Provider Cards */}
      <div className="space-y-4">
        {providers.map((p) => {
          const s = settings[p.key] || { value: "", enabled: false };
          return (
            <Card key={p.key} className="border-border">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 font-bold text-primary text-sm font-display">
                      {p.name[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-foreground">{p.name}</p>
                        <Badge variant={p.badge === "Recommended" ? "default" : "secondary"} className="text-[10px]">{p.badge}</Badge>
                        {s.value && <Badge variant="outline" className="text-[10px]">Key Set</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{p.description}</p>
                    </div>
                  </div>
                  <Switch
                    checked={s.enabled}
                    onCheckedChange={(checked) => updateSetting(p.key, undefined, checked)}
                  />
                </div>

                {/* Tools this provider powers */}
                <div className="flex flex-wrap gap-1.5">
                  <span className="text-[10px] font-display uppercase tracking-wider text-muted-foreground mr-1">Powers:</span>
                  {p.usedBy.map((tool) => (
                    <span key={tool} className="text-[10px] rounded-full bg-muted px-2 py-0.5 text-muted-foreground">{tool}</span>
                  ))}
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

                <p className="text-[11px] text-muted-foreground">
                  Get your API key at{" "}
                  <a href={p.docsUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {p.docsUrl.replace("https://", "")}
                  </a>
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AISettings;
