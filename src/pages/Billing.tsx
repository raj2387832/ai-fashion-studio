import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const Billing = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [currentPlanId, setCurrentPlanId] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("plans").select("*").eq("is_active", true).order("price").then(({ data }) => {
      if (data) setPlans(data);
    });

    if (user) {
      supabase.from("user_subscriptions").select("*").eq("user_id", user.id).maybeSingle().then(({ data }) => {
        if (data) {
          setSubscription(data);
          setCurrentPlanId(data.plan_id);
        }
      });
    }
  }, [user]);

  const handleSelectPlan = (planId: string, planName: string) => {
    if (planId === currentPlanId) return;
    toast.info(`Stripe checkout for "${planName}" will be available once the admin configures Stripe keys in the admin panel.`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-2">
          <CreditCard className="h-8 w-8 text-primary" />
          Billing & Subscription
        </h1>
        <p className="mt-1 text-muted-foreground">Manage your subscription plan and billing.</p>
      </div>

      {subscription && (
        <Card className="border-border">
          <CardHeader>
            <CardTitle className="font-serif text-lg">Current Subscription</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Status</p>
                <Badge variant="default">{subscription.status}</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Generations Used</p>
                <p className="font-bold text-foreground">{subscription.generations_used}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Period Ends</p>
                <p className="text-sm text-foreground">{subscription.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : "N/A"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => {
          const features = (plan.features as string[]) || [];
          const isCurrent = plan.id === currentPlanId;
          return (
            <Card key={plan.id} className={cn("border-border relative", isCurrent && "ring-2 ring-primary")}>
              {isCurrent && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">Current Plan</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="font-serif text-xl">{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">${plan.price}</span>
                  <span className="text-muted-foreground">/mo</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{plan.generation_limit} generations/month</p>
                <ul className="space-y-2">
                  {features.map((f: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                      <Check className="h-4 w-4 text-primary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : "default"}
                  disabled={isCurrent}
                  onClick={() => handleSelectPlan(plan.id, plan.name)}
                >
                  {isCurrent ? "Current Plan" : plan.price === 0 ? "Downgrade" : "Upgrade"}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default Billing;
