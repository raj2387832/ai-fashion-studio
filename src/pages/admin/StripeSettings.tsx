import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Save, CreditCard, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

const StripeSettings = () => {
  const [publishableKey, setPublishableKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showPublishable, setShowPublishable] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("admin_settings").select("*").in("setting_key", [
      "stripe_publishable_key", "stripe_secret_key", "stripe_enabled", "stripe_webhook_secret"
    ]).then(({ data }) => {
      if (data) {
        data.forEach((s: any) => {
          if (s.setting_key === "stripe_publishable_key") setPublishableKey(s.setting_value);
          if (s.setting_key === "stripe_secret_key") setSecretKey(s.setting_value);
          if (s.setting_key === "stripe_webhook_secret") setWebhookSecret(s.setting_value);
          if (s.setting_key === "stripe_enabled") setEnabled(s.is_enabled);
        });
      }
    });
  }, []);

  const upsertSetting = async (key: string, value: string, isEnabled?: boolean) => {
    const payload: any = {
      setting_key: key,
      setting_value: value,
      updated_at: new Date().toISOString(),
    };
    if (isEnabled !== undefined) payload.is_enabled = isEnabled;

    const { data: existing } = await supabase.from("admin_settings").select("id").eq("setting_key", key).maybeSingle();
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
        upsertSetting("stripe_publishable_key", publishableKey),
        upsertSetting("stripe_secret_key", secretKey),
        upsertSetting("stripe_webhook_secret", webhookSecret),
        upsertSetting("stripe_enabled", String(enabled), enabled),
      ]);
      toast.success("Stripe settings saved!");
    } catch {
      toast.error("Failed to save Stripe settings");
    } finally {
      setSaving(false);
    }
  };

  const isConfigured = enabled && publishableKey && secretKey;
  const hasValidKeys = publishableKey.startsWith("pk_") && secretKey.startsWith("sk_");

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Payments</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
          <CreditCard className="h-8 w-8 text-primary" />
          Stripe Settings
        </h1>
        <p className="mt-1 text-muted-foreground">Configure Stripe API keys for subscription payments. Users cannot see these keys.</p>
      </motion.div>

      {/* Status Banner */}
      <Card className={isConfigured ? "border-green-500/20 bg-green-500/5" : "border-yellow-500/20 bg-yellow-500/5"}>
        <CardContent className="p-5 flex items-center gap-4">
          {isConfigured ? (
            <>
              <CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" />
              <div>
                <p className="font-medium text-foreground">Stripe is configured and {hasValidKeys ? "ready" : "saved"}</p>
                <p className="text-sm text-muted-foreground">Users can subscribe to paid plans through the billing page.</p>
              </div>
            </>
          ) : (
            <>
              <AlertTriangle className="h-6 w-6 text-yellow-600 shrink-0" />
              <div>
                <p className="font-medium text-foreground">Stripe is not configured</p>
                <p className="text-sm text-muted-foreground">Add your Stripe keys below to enable subscription payments.</p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="font-serif text-xl">Payment Processing</CardTitle>
              <CardDescription>Connect your Stripe account to accept payments.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-sm text-muted-foreground">Enable Stripe</Label>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label>Publishable Key</Label>
            <div className="relative">
              <Input
                type={showPublishable ? "text" : "password"}
                placeholder="pk_live_..."
                value={publishableKey}
                onChange={(e) => setPublishableKey(e.target.value)}
                className="pr-10"
              />
              <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowPublishable(!showPublishable)}>
                {showPublishable ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {publishableKey && !publishableKey.startsWith("pk_") && (
              <p className="text-xs text-destructive">Publishable key should start with "pk_"</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Secret Key</Label>
            <div className="relative">
              <Input
                type={showSecret ? "text" : "password"}
                placeholder="sk_live_..."
                value={secretKey}
                onChange={(e) => setSecretKey(e.target.value)}
                className="pr-10"
              />
              <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowSecret(!showSecret)}>
                {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            {secretKey && !secretKey.startsWith("sk_") && (
              <p className="text-xs text-destructive">Secret key should start with "sk_"</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Webhook Secret (optional)</Label>
            <div className="relative">
              <Input
                type={showWebhook ? "text" : "password"}
                placeholder="whsec_..."
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
                className="pr-10"
              />
              <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowWebhook(!showWebhook)}>
                {showWebhook ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Used to verify incoming webhook events from Stripe.</p>
          </div>

          <Button onClick={handleSave} disabled={saving} className="gap-2 w-full" size="lg">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Stripe Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Setup Guide</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">1</div>
            <p>Create a <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">Stripe account <ExternalLink className="h-3 w-3" /></a> if you don't have one.</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">2</div>
            <p>Navigate to <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">Developers → API Keys <ExternalLink className="h-3 w-3" /></a> to get your keys.</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">3</div>
            <p>Paste the Publishable and Secret keys above and enable Stripe.</p>
          </div>
          <div className="flex items-start gap-3">
            <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">4</div>
            <p>Create subscription products in Stripe matching your plan names (Free, Basic, Pro).</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StripeSettings;
