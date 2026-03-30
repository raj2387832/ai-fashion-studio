import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Ticket, Gift, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { motion } from "framer-motion";

const RedeemPromo = () => {
  const { user } = useAuth();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [redeemed, setRedeemed] = useState(false);
  const [reward, setReward] = useState("");

  const handleRedeem = async () => {
    if (!code.trim()) { toast.error("Please enter a promo code"); return; }
    if (!user) { toast.error("You must be logged in"); return; }

    setLoading(true);
    try {
      // Find the promo code
      const { data: promoCode, error: findError } = await supabase
        .from("promo_codes")
        .select("*")
        .eq("code", code.toUpperCase().trim())
        .eq("is_active", true)
        .maybeSingle();

      if (findError || !promoCode) {
        toast.error("Invalid or inactive promo code");
        setLoading(false);
        return;
      }

      // Check expiration
      if (promoCode.expires_at && new Date(promoCode.expires_at) < new Date()) {
        toast.error("This promo code has expired");
        setLoading(false);
        return;
      }

      // Check max uses
      if (promoCode.max_uses && promoCode.current_uses >= promoCode.max_uses) {
        toast.error("This promo code has reached its maximum uses");
        setLoading(false);
        return;
      }

      // Check if user already redeemed this code
      const { data: existing } = await supabase
        .from("promo_code_redemptions")
        .select("id")
        .eq("promo_code_id", promoCode.id)
        .eq("user_id", user.id)
        .maybeSingle();

      if (existing) {
        toast.error("You have already redeemed this code");
        setLoading(false);
        return;
      }

      // Apply the promo code
      if (promoCode.type === "credits") {
        // Add credits by reducing generations_used (giving more room)
        const { data: sub } = await supabase
          .from("user_subscriptions")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (sub) {
          const newUsed = Math.max(0, sub.generations_used - (promoCode.credits_amount || 0));
          await supabase.from("user_subscriptions").update({
            generations_used: newUsed,
            updated_at: new Date().toISOString(),
          }).eq("id", sub.id);
        }
        setReward(`+${promoCode.credits_amount} free generation credits!`);
      } else {
        setReward(`${promoCode.discount_percent}% discount applied! Contact support for billing adjustment.`);
      }

      // Record redemption
      await supabase.from("promo_code_redemptions").insert({
        promo_code_id: promoCode.id,
        user_id: user.id,
      });

      // Increment current_uses
      await supabase.from("promo_codes").update({
        current_uses: promoCode.current_uses + 1,
        updated_at: new Date().toISOString(),
      }).eq("id", promoCode.id);

      setRedeemed(true);
      toast.success("Promo code redeemed successfully!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to redeem code");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <Gift className="h-8 w-8 text-primary" />
          Redeem Promo Code
        </h1>
        <p className="mt-1 text-muted-foreground">Enter a promotional code to unlock free credits or discounts.</p>
      </motion.div>

      <Card className="border-border max-w-md">
        <CardHeader>
          <CardTitle className="font-serif text-xl flex items-center gap-2">
            <Ticket className="h-5 w-5 text-primary" />
            Enter Code
          </CardTitle>
          <CardDescription>Got a promo code? Enter it below to claim your reward.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {redeemed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6"
            >
              <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <p className="text-lg font-serif font-bold text-foreground">Code Redeemed!</p>
              <Badge className="mt-2 bg-green-500/10 text-green-600 border-green-500/20 text-sm px-4 py-1">
                {reward}
              </Badge>
              <Button
                variant="outline"
                className="mt-6 w-full"
                onClick={() => { setRedeemed(false); setCode(""); setReward(""); }}
              >
                Redeem Another Code
              </Button>
            </motion.div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Promo Code</Label>
                <Input
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. SUMMER2026"
                  className="font-mono text-center text-lg h-12 tracking-widest"
                />
              </div>
              <Button onClick={handleRedeem} disabled={loading || !code.trim()} className="w-full gap-2 h-11">
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Redeeming...</>
                ) : (
                  <><Gift className="h-4 w-4" /> Redeem Code</>
                )}
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RedeemPromo;
