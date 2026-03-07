import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Eye, EyeOff, Save, CreditCard } from "lucide-react";

const StripeSettings = () => {
  const [publishableKey, setPublishableKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [showPublishable, setShowPublishable] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("admin_settings").select("*").in("setting_key", ["stripe_publishable_key", "stripe_secret_key", "stripe_enabled"]).then(({ data }) => {
      if (data) {
        data.forEach((s: any) => {
          if (s.setting_key === "stripe_publishable_key") setPublishableKey(s.setting_value);
          if (s.setting_key === "stripe_secret_key") setSecretKey(s.setting_value);
          if (s.setting_key === "stripe_enabled") setEnabled(s.is_enabled);
        });
      }
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    const now = new Date().toISOString();
    
    const updates = [
      supabase.from("admin_settings").update({ setting_value: publishableKey, updated_at: now }).eq("setting_key", "stripe_publishable_key"),
      supabase.from("admin_settings").update({ setting_value: secretKey, updated_at: now }).eq("setting_key", "stripe_secret_key"),
      supabase.from("admin_settings").update({ is_enabled: enabled, updated_at: now }).eq("setting_key", "stripe_enabled"),
    ];
    
    const results = await Promise.all(updates);
    setSaving(false);
    const hasError = results.some(r => r.error);
    if (hasError) toast.error("Failed to save Stripe settings");
    else toast.success("Stripe settings saved!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <CreditCard className="h-8 w-8 text-primary" />
          Stripe Settings
        </h1>
        <p className="mt-1 text-muted-foreground">Configure your Stripe API keys for payment processing. Users cannot see these keys.</p>
      </div>

      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-xl">Payment Processing</CardTitle>
            <div className="flex items-center gap-2">
              <Label className="text-sm text-muted-foreground">Enable Stripe</Label>
              <Switch checked={enabled} onCheckedChange={setEnabled} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Stripe Publishable Key</Label>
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
          </div>
          <div className="space-y-2">
            <Label>Stripe Secret Key</Label>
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
          </div>
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Stripe Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <Badge variant={enabled && publishableKey && secretKey ? "default" : "secondary"}>
              {enabled && publishableKey && secretKey ? "Active" : "Not Configured"}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {enabled && publishableKey && secretKey
                ? "Stripe is configured and active. Users can subscribe to plans."
                : "Add your Stripe keys and enable payments to start accepting subscriptions."}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StripeSettings;
