import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Check, CreditCard, Sparkles, Crown, Gem, Zap, Calendar, BarChart3 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const planIcons: Record<string, any> = {
  Free: Sparkles,
  Basic: Crown,
  Pro: Gem,
};

const Billing = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<any[]>([]);
  const [subscription, setSubscription] = useState<any>(null);
  const [currentPlan, setCurrentPlan] = useState<any>(null);
  const [annual, setAnnual] = useState(false);

  useEffect(() => {
    supabase.from("plans").select("*").eq("is_active", true).order("price").then(({ data }) => {
      if (data) setPlans(data);
    });

    if (user) {
      supabase.from("user_subscriptions").select("*, plans(*)").eq("user_id", user.id).maybeSingle().then(({ data }) => {
        if (data) {
          setSubscription(data);
          setCurrentPlan((data as any).plans);
        }
      });
    }
  }, [user]);

  const handleSelectPlan = (planId: string, planName: string) => {
    if (currentPlan?.id === planId) return;
    toast.info(`Stripe checkout for "${planName}" (${annual ? "annual" : "monthly"}) will be available once the admin configures Stripe keys in the admin panel.`);
  };

  const getPrice = (monthlyPrice: number) => {
    if (monthlyPrice === 0) return 0;
    return annual ? +(monthlyPrice * 0.8).toFixed(2) : monthlyPrice;
  };

  const usagePercent = subscription && currentPlan
    ? Math.min((subscription.generations_used / currentPlan.generation_limit) * 100, 100)
    : 0;

  const daysLeft = subscription?.current_period_end
    ? Math.max(0, Math.ceil((new Date(subscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-serif text-3xl font-bold text-foreground flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          Billing & Subscription
        </h1>
        <p className="mt-2 text-muted-foreground">Manage your plan, track usage, and upgrade anytime.</p>
      </motion.div>

      {/* Usage Overview Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card className="border-border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">Generations Used</p>
              </div>
              <p className="text-3xl font-bold text-foreground font-serif">
                {subscription?.generations_used ?? 0}
                <span className="text-base font-normal text-muted-foreground">
                  /{currentPlan?.generation_limit ?? "∞"}
                </span>
              </p>
              <Progress value={usagePercent} className="mt-3 h-2" />
              <p className="text-xs text-muted-foreground mt-1.5">
                {usagePercent < 80 ? "You're on track" : usagePercent < 100 ? "Running low — consider upgrading" : "Limit reached"}
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent/10">
                  <Crown className="h-4 w-4 text-accent" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">Current Plan</p>
              </div>
              <p className="text-3xl font-bold text-foreground font-serif">{currentPlan?.name ?? "Free"}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {currentPlan ? `$${currentPlan.price}/month` : "No active subscription"}
              </p>
              {subscription && (
                <Badge variant={subscription.status === "active" ? "default" : "secondary"} className="mt-2">
                  {subscription.status}
                </Badge>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card className="border-border bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium text-muted-foreground">Billing Period</p>
              </div>
              <p className="text-3xl font-bold text-foreground font-serif">{daysLeft}<span className="text-base font-normal text-muted-foreground"> days left</span></p>
              <p className="text-sm text-muted-foreground mt-1">
                {subscription?.current_period_end
                  ? `Renews ${new Date(subscription.current_period_end).toLocaleDateString()}`
                  : "No active billing period"}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Plans */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <h2 className="font-serif text-2xl font-bold text-foreground">Available Plans</h2>
          </div>

          {/* Annual/Monthly Toggle */}
          <div className="flex items-center gap-3">
            <span className={cn("text-sm font-medium transition-colors", !annual ? "text-foreground" : "text-muted-foreground")}>Monthly</span>
            <button
              onClick={() => setAnnual(!annual)}
              className={cn(
                "relative inline-flex h-7 w-[52px] items-center rounded-full transition-colors duration-300",
                annual ? "bg-primary" : "bg-muted"
              )}
            >
              <span className={cn(
                "inline-block h-5 w-5 rounded-full bg-white shadow-md transition-transform duration-300",
                annual ? "translate-x-[28px]" : "translate-x-[4px]"
              )} />
            </button>
            <span className={cn("text-sm font-medium transition-colors", annual ? "text-foreground" : "text-muted-foreground")}>
              Annual
            </span>
            {annual && (
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary"
              >
                Save 20%
              </motion.span>
            )}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan, i) => {
            const features = (plan.features as string[]) || [];
            const isCurrent = currentPlan?.id === plan.id;
            const isFreePlan = plan.price === 0 && !currentPlan;
            const isPopular = plan.name === "Basic";
            const Icon = planIcons[plan.name] || Sparkles;
            const displayPrice = getPrice(plan.price);

            return (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
              >
                <Card className={cn(
                  "relative border-border transition-all duration-300 hover:shadow-lg h-full flex flex-col",
                  isPopular && "border-primary/50 shadow-xl shadow-primary/10",
                  isCurrent && "ring-2 ring-primary"
                )}>
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-4 py-1 text-xs font-display font-bold uppercase tracking-widest text-primary-foreground shadow-lg">
                      <Sparkles className="h-3 w-3" />
                      Most Popular
                    </div>
                  )}
                  {isCurrent && !isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-primary text-primary-foreground shadow-md">Current Plan</Badge>
                    </div>
                  )}

                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3 mb-2">
                      <div className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl",
                        isPopular ? "bg-primary text-primary-foreground" : "bg-primary/10"
                      )}>
                        <Icon className={cn("h-5 w-5", isPopular ? "text-primary-foreground" : "text-primary")} />
                      </div>
                      <CardTitle className="font-serif text-xl">{plan.name}</CardTitle>
                    </div>
                    <div className="flex items-baseline gap-1 mt-2">
                      <span className="text-4xl font-bold text-foreground font-serif">${displayPrice}</span>
                      <span className="text-muted-foreground text-sm">
                        {plan.price === 0 ? "forever" : annual ? "/mo · billed yearly" : "/month"}
                      </span>
                    </div>
                    {annual && plan.price > 0 && (
                      <p className="text-xs text-muted-foreground line-through mt-1">${plan.price}/month</p>
                    )}
                    <p className="text-sm text-muted-foreground mt-1">
                      {plan.generation_limit} generations/month
                      {plan.price > 0 && (
                        <span className="text-primary font-medium"> · ${(displayPrice / plan.generation_limit).toFixed(2)}/gen</span>
                      )}
                    </p>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col">
                    <ul className="space-y-2.5 flex-1">
                      {features.map((f: string, idx: number) => (
                        <li key={idx} className="flex items-center gap-2.5 text-sm text-foreground">
                          <div className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full shrink-0",
                            isPopular ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                          )}>
                            <Check className="h-3 w-3" />
                          </div>
                          {f}
                        </li>
                      ))}
                    </ul>

                    <Button
                      className={cn(
                        "w-full mt-6 h-11 rounded-xl font-semibold transition-all",
                        isPopular && !isCurrent && !isFreePlan && "shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02]",
                        !isPopular && !isCurrent && !isFreePlan && "hover:scale-[1.02]"
                      )}
                      variant={isCurrent || isFreePlan ? "outline" : isPopular ? "default" : "outline"}
                      disabled={isCurrent || isFreePlan}
                      onClick={() => handleSelectPlan(plan.id, plan.name)}
                    >
                      {isCurrent ? "Current Plan" : isFreePlan ? "Current Plan" : `Upgrade to ${plan.name}`}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Billing;
