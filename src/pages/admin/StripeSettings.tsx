import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useDemo } from "@/contexts/DemoContext";
import { adminFetch } from "@/lib/admin-fetch";
import { Eye, EyeOff, Save, CreditCard, CheckCircle2, AlertTriangle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

const StripeSettings = () => {
  const { isDemo } = useDemo();
  const [publishableKey, setPublishableKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showPublishable, setShowPublishable] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isDemo) {
      setPublishableKey("pk_live_51N\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022rX");
      setSecretKey("sk_live_51N\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022qZ");
      setWebhookSecret("whsec_\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022mK");
      setEnabled(true);
      return;
    }
    const fetchSettings = async () => {
      try {
        const res = await adminFetch("/api/admin/settings?keys=stripe_publishable_key,stripe_secret_key,stripe_enabled,stripe_webhook_secret");
        if (!res.ok) return;
        const data = await res.json();
        for (const s of (data.settings || [])) {
          if (s.setting_key === "stripe_publishable_key") setPublishableKey(s.setting_value);
          if (s.setting_key === "stripe_secret_key") setSecretKey(s.setting_value);
          if (s.setting_key === "stripe_webhook_secret") setWebhookSecret(s.setting_value);
          if (s.setting_key === "stripe_enabled") setEnabled(s.is_enabled);
        }
      } catch { /* settings not configured yet */ }
    };
    fetchSettings();
  }, [isDemo]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await adminFetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: [
            { setting_key: "stripe_publishable_key", setting_value: publishableKey },
            { setting_key: "stripe_secret_key", setting_value: secretKey },
            { setting_key: "stripe_webhook_secret", setting_value: webhookSecret },
            { setting_key: "stripe_enabled", setting_value: String(enabled), is_enabled: enabled },
          ],
        }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success("Stripe settings saved!");
    } catch { toast.error("Failed to save"); }
    finally { setSaving(false); }
  };

  const isConfigured = enabled && publishableKey && secretKey;
  const hasValidKeys = publishableKey.startsWith("pk_") && secretKey.startsWith("sk_");

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Payments</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
          <CreditCard className="h-8 w-8 text-primary" /> Stripe Settings
        </h1>
        <p className="mt-1 text-muted-foreground">Configure Stripe API keys for subscription payments.</p>
      </motion.div>

      <Card className={isConfigured ? "border-green-500/20 bg-green-500/5" : "border-yellow-500/20 bg-yellow-500/5"}>
        <CardContent className="p-5 flex items-center gap-4">
          {isConfigured ? (
            <><CheckCircle2 className="h-6 w-6 text-green-600 shrink-0" /><div><p className="font-medium text-foreground">Stripe is configured and {hasValidKeys ? "ready" : "saved"}</p><p className="text-sm text-muted-foreground">Users can subscribe to paid plans.</p></div></>
          ) : (
            <><AlertTriangle className="h-6 w-6 text-yellow-600 shrink-0" /><div><p className="font-medium text-foreground">Stripe is not configured</p><p className="text-sm text-muted-foreground">Add your Stripe keys below to enable payments.</p></div></>
          )}
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div><CardTitle className="font-serif text-xl">Payment Processing</CardTitle><CardDescription>Connect your Stripe account.</CardDescription></div>
            <div className="flex items-center gap-2"><Label className="text-sm text-muted-foreground">Enable Stripe</Label><Switch checked={enabled} onCheckedChange={setEnabled} /></div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {[
            { label: "Publishable Key", value: publishableKey, setValue: setPublishableKey, show: showPublishable, setShow: setShowPublishable, placeholder: "pk_live_...", prefix: "pk_" },
            { label: "Secret Key", value: secretKey, setValue: setSecretKey, show: showSecret, setShow: setShowSecret, placeholder: "sk_live_...", prefix: "sk_" },
            { label: "Webhook Secret (optional)", value: webhookSecret, setValue: setWebhookSecret, show: showWebhook, setShow: setShowWebhook, placeholder: "whsec_...", prefix: "" },
          ].map(field => (
            <div key={field.label} className="space-y-2">
              <Label>{field.label}</Label>
              <div className="relative">
                <Input type={field.show ? "text" : "password"} placeholder={field.placeholder} value={field.value} onChange={(e) => field.setValue(e.target.value)} className="pr-10" />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => field.setShow(!field.show)}>
                  {field.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {field.prefix && field.value && !field.value.startsWith(field.prefix) && (
                <p className="text-xs text-destructive">Key should start with "{field.prefix}"</p>
              )}
            </div>
          ))}
          <Button onClick={handleSave} disabled={saving} className="gap-2 w-full" size="lg">
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Stripe Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Setup Guide</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          {[
            { text: <>Create a <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">Stripe account <ExternalLink className="h-3 w-3" /></a></> },
            { text: <>Get keys from <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">Developers → API Keys <ExternalLink className="h-3 w-3" /></a></> },
            { text: "Paste keys above and enable Stripe" },
            { text: "Create subscription products matching your plan names" },
          ].map((step, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">{i + 1}</div>
              <p>{step.text}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default StripeSettings;
