import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, Crown, Gem } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Try AI fashion tools with limited generations.",
    features: ["5 generations/month", "All AI tools", "Standard quality", "Community support"],
    cta: "Get Started",
    ctaLink: "/signup",
    popular: false,
    icon: Sparkles,
  },
  {
    name: "Basic",
    price: "$9",
    period: "/month",
    description: "For regular users who need more generations.",
    features: ["50 generations/month", "All AI tools", "High quality output", "Priority support", "Download in HD"],
    cta: "Subscribe Now",
    ctaLink: "/signup",
    popular: true,
    icon: Crown,
  },
  {
    name: "Pro",
    price: "$29",
    period: "/month",
    description: "Unlimited creativity for professionals and teams.",
    features: [
      "500 generations/month",
      "All AI tools",
      "Ultra HD quality",
      "Priority support",
      "API access",
      "Batch processing",
      "Custom styles",
    ],
    cta: "Go Pro",
    ctaLink: "/signup",
    popular: false,
    icon: Gem,
  },
];

export const PricingSection = () => (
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
        <span className="editorial-label mb-6 inline-block">
          — Pricing —
        </span>
        <h2 className="font-serif text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
          Simple, <span className="gradient-text">Transparent</span> Pricing
        </h2>
        <p className="mt-6 text-lg text-muted-foreground">
          Start free, upgrade when you need more. No hidden fees.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-3 items-start max-w-5xl mx-auto">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            className={`group relative rounded-2xl border p-8 transition-all duration-500 ${
              plan.popular
                ? "border-primary/50 bg-card shadow-2xl shadow-primary/10 md:-mt-6 md:mb-6 premium-border"
                : "border-border bg-card hover:border-primary/20"
            }`}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            whileHover={{
              y: plan.popular ? -8 : -4,
              boxShadow: plan.popular
                ? "0 30px 60px -15px hsl(var(--primary) / 0.15)"
                : "0 20px 40px -15px hsl(var(--primary) / 0.08)"
            }}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-gradient-to-r from-primary to-accent px-5 py-1.5 text-xs font-display font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/25">
                <Sparkles className="h-3.5 w-3.5" />
                Most Popular
              </div>
            )}

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <plan.icon className="h-5 w-5 text-primary" />
            </div>

            <h3 className="font-serif text-2xl font-bold text-foreground">{plan.name}</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-bold tracking-tight text-foreground font-serif">{plan.price}</span>
              <span className="text-muted-foreground font-display text-sm">{plan.period}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>
            
            <ul className="mt-8 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-foreground">
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full ${plan.popular ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                    <Check className="h-3 w-3" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            
            <Link to={plan.ctaLink} className="mt-8 block">
              <Button 
                className={`w-full h-12 rounded-xl font-semibold transition-all ${plan.popular ? "shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02]" : "hover:scale-[1.02]"}`}
                variant={plan.popular ? "default" : "outline"}
              >
                {plan.cta}
              </Button>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
