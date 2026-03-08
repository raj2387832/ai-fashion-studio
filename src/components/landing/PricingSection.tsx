import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Crown, Gem } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const planIcons: Record<string, any> = { Free: Sparkles, Basic: Crown, Pro: Gem };

export const PricingSection = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [annual, setAnnual] = useState(false);

  useEffect(() => {
    supabase.from("plans").select("*").eq("is_active", true).order("price").then(({ data }) => {
      if (data) setPlans(data);
    });
  }, []);

  const getPrice = (monthlyPrice: number) => {
    if (monthlyPrice === 0) return 0;
    return annual ? +(monthlyPrice * 0.8).toFixed(2) : monthlyPrice;
  };

  return (
    <section id="pricing" className="relative py-24 lg:py-36 overflow-hidden">
      <div className="absolute top-20 left-[20%] h-[400px] w-[400px] rounded-full bg-primary/5 blur-[120px]" />
      <div className="absolute bottom-20 right-[20%] h-[400px] w-[400px] rounded-full bg-accent/5 blur-[120px]" />

      <div className="container mx-auto px-4 relative">
        <motion.div
          className="mx-auto max-w-3xl text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <span className="editorial-label mb-6 inline-block">— Pricing —</span>
          <h2 className="font-serif text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
            Simple, <span className="gradient-text">Transparent</span> Pricing
          </h2>
          <p className="mt-6 text-lg text-muted-foreground">
            Start free, upgrade when you need more. No hidden fees.
          </p>

          {/* Annual/Monthly Toggle */}
          <div className="mt-8 flex items-center justify-center gap-3">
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
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3 items-start max-w-5xl mx-auto">
          {plans.map((plan, i) => {
            const isPopular = plan.name === "Basic";
            const Icon = planIcons[plan.name] || Sparkles;
            const features = (plan.features as string[]) || [];
            const displayPrice = getPrice(plan.price);

            return (
              <motion.div
                key={plan.id}
                className={`group relative rounded-2xl border p-8 transition-all duration-500 ${
                  isPopular
                    ? "border-primary/50 bg-card shadow-2xl shadow-primary/10 md:-mt-6 md:mb-6 premium-border"
                    : "border-border bg-card hover:border-primary/20"
                }`}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{
                  y: isPopular ? -8 : -4,
                  boxShadow: isPopular
                    ? "0 30px 60px -15px hsl(var(--primary) / 0.15)"
                    : "0 20px 40px -15px hsl(var(--primary) / 0.08)",
                }}
              >
                {isPopular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-5 py-1.5 text-xs font-display font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/25">
                    <Sparkles className="h-3.5 w-3.5" />
                    Most Popular
                  </div>
                )}

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4">
                  <Icon className="h-5 w-5 text-primary" />
                </div>

                <h3 className="font-serif text-2xl font-bold text-foreground">{plan.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-5xl font-bold tracking-tight text-foreground font-serif">
                    ${displayPrice}
                  </span>
                  <span className="text-muted-foreground font-display text-sm">
                    {plan.price === 0 ? "forever" : annual ? "/mo · billed yearly" : "/month"}
                  </span>
                </div>
                {annual && plan.price > 0 && (
                  <p className="mt-1 text-xs text-muted-foreground line-through">${plan.price}/month</p>
                )}
                <p className="mt-3 text-sm text-muted-foreground">
                  {plan.generation_limit} generations/month
                </p>

                <ul className="mt-8 space-y-3">
                  {features.map((f: string) => (
                    <li key={f} className="flex items-center gap-3 text-sm text-foreground">
                      <div
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          isPopular ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                        }`}
                      >
                        <Check className="h-3 w-3" />
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link to="/signup" className="mt-8 block">
                  <Button
                    className={`w-full h-12 rounded-xl font-semibold transition-all ${
                      isPopular
                        ? "shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02]"
                        : "hover:scale-[1.02]"
                    }`}
                    variant={isPopular ? "default" : "outline"}
                  >
                    {plan.price === 0 ? "Get Started" : `Subscribe to ${plan.name}`}
                  </Button>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
