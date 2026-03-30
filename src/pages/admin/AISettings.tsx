import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, CheckCircle2, Info, Zap, Shield, AlertCircle, Eye, EyeOff, Loader2, ExternalLink, Save } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { useDemoGuard } from "@/hooks/use-demo-guard";

const toolProviders = [
  { tool: "Clothes Changer", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Outfit Generator", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Background Changer", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Fashion Photoshoot", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Image Generator", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Object Remover", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Style Preview Generator", model: "Gemini 2.5 Flash Image", status: "Active" },
  { tool: "Watermark Applicator", model: "Pass-through", status: "Active" },
];

const AISettings = () => {
  const { isDemo, guardDemo } = useDemoGuard();
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [provider, setProvider] = useState<string | null>(null);

  useEffect(() => {
    if (isDemo) {
      setApiKey("AIzaSy...RE");
      setIsConfigured(true);
      setProvider("Demo Mode");
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        const response = await fetch("/api/api-key-status");
        const data = await response.json();
        if (data.configured) {
          setIsConfigured(true);
          setApiKey(data.maskedKey || "");
          setProvider(data.provider || null);
        }
      } catch {}
      setLoading(false);
    };
    load();
  }, [isDemo]);

  const handleSave = async () => {
    if (!apiKey.trim()) { toast.error("Please enter an API key"); return; }
    if (guardDemo("Saving API key")) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("admin_session_token") || "";
      const response = await fetch("/api/save-api-key", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-token": token },
        body: JSON.stringify({ key: apiKey.trim() }),
      });
      const data = await response.json();
      if (!response.ok || data.error) {
        toast.error(data.error || "Failed to save API key");
      } else {
        toast.success("API key saved successfully");
        setIsConfigured(true);
      }
    } catch {
      toast.error("Failed to save API key");
    }
    setSaving(false);
  };

  const handleTest = async () => {
    if (guardDemo("Testing connection")) return;
    setTesting(true);
    try {
      const response = await fetch("/api/generate-style-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: "A simple white t-shirt on a white background", toolType: "clothes-changer" }),
      });
      const data = await response.json();
      if (!response.ok || data?.error) throw new Error(data?.error || "Test failed");
      if (data?.image) toast.success("AI connection working! Image generated successfully.");
      else toast.error("Test returned no image");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "AI connection test failed");
    }
    setTesting(false);
  };

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Configuration</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          AI Provider Settings
        </h1>
        <p className="mt-1 text-muted-foreground">Configure your Google Gemini API key to power all AI tools.</p>
      </motion.div>

      <Card className={isConfigured ? "border-green-500/30 bg-green-500/5" : "border-destructive/30 bg-destructive/5"}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            {isConfigured ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0" />
                <div>
                  <p className="font-medium text-foreground">AI Provider Connected</p>
                  <p className="text-sm text-muted-foreground">
                    {provider === "Replit AI Integration"
                      ? "Using Replit AI Integration — no API key needed. Charges billed to your Replit credits."
                      : "Google Gemini API key is configured and active."}
                  </p>
                  {provider && (
                    <Badge variant="outline" className="mt-1 text-xs">{provider}</Badge>
                  )}
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                <div>
                  <p className="font-medium text-foreground">AI Provider Not Configured</p>
                  <p className="text-sm text-muted-foreground">Add your Google Gemini API key below to enable all AI tools.</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Google Gemini API Key</CardTitle>
          <CardDescription>
            This key powers all AI image generation and editing tools.
            Get your API key from{" "}
            <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline inline-flex items-center gap-1">
              Google AI Studio <ExternalLink className="h-3 w-3" />
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>API Key</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={e => setApiKey(e.target.value)}
                  placeholder="AIza..."
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <Button onClick={handleSave} disabled={saving} className="gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Save
              </Button>
            </div>
          </div>

          {isConfigured && (
            <Button variant="outline" onClick={handleTest} disabled={testing} className="gap-2">
              {testing ? <><Loader2 className="h-4 w-4 animate-spin" /> Testing...</> : <><Zap className="h-4 w-4" /> Test Connection</>}
            </Button>
          )}

          <div className="rounded-lg bg-muted/50 p-4 space-y-2">
            <p className="text-sm font-medium text-foreground">Setup Guide</p>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
              <li>Go to <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google AI Studio</a></li>
              <li>Sign in with your Google account</li>
              <li>Click "Create API Key" and select a project</li>
              <li>Copy the generated key and paste it above</li>
              <li>Click Save, then Test Connection to verify</li>
            </ol>
            <p className="text-xs text-muted-foreground mt-2">
              <Shield className="h-3 w-3 inline mr-1" />
              Your API key is stored securely on the server and never exposed to users.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle className="font-serif text-lg">Tool to AI Model Mapping</CardTitle>
          </div>
          <CardDescription>Each tool uses Google Gemini 2.0 Flash for generation.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2.5 pr-4 font-medium text-muted-foreground">Tool</th>
                  <th className="text-left py-2.5 pr-4 font-medium text-muted-foreground">AI Model</th>
                  <th className="text-left py-2.5 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {toolProviders.map((tp) => (
                  <tr key={tp.tool} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 pr-4 font-medium text-foreground">{tp.tool}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">{tp.model}</Badge>
                    </td>
                    <td className="py-3">
                      {isConfigured ? (
                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-[10px]">
                          <CheckCircle2 className="h-2.5 w-2.5 mr-1" /> Active
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="text-[10px]">
                          <AlertCircle className="h-2.5 w-2.5 mr-1" /> No API Key
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Rate Limits & Usage</CardTitle>
          <CardDescription>Google Gemini API has its own rate limits based on your plan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-foreground">Free tier: 15 requests/minute, 1,500 requests/day</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-accent" />
            <span className="text-foreground">Pay-as-you-go: Higher limits based on your Google Cloud billing</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-destructive" />
            <span className="text-foreground">429 errors will show a retry message to users automatically</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AISettings;
