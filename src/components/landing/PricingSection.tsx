import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";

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
  },
];

export const PricingSection = () => (
  <section id="pricing" className="py-20 lg:py-28">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <span className="mb-4 inline-block rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent">
          Pricing
        </span>
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
          Simple, Transparent Pricing
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Start free, upgrade when you need more. No hidden fees.
        </p>
      </motion.div>

      <div className="mt-14 grid gap-6 md:grid-cols-3 items-start">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            className={`relative rounded-2xl border p-7 transition-all duration-300 ${
              plan.popular
                ? "border-primary bg-card shadow-2xl shadow-primary/10 ring-1 ring-primary/20 md:-mt-4 md:mb-4"
                : "border-border bg-card hover:border-primary/20 hover:shadow-lg"
            }`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            {plan.popular && (
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground shadow-lg shadow-primary/25">
                <Sparkles className="h-3 w-3" />
                Most Popular
              </div>
            )}
            <h3 className="font-serif text-2xl font-bold text-foreground">{plan.name}</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-bold tracking-tight text-foreground">{plan.price}</span>
              <span className="text-muted-foreground">{plan.period}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>
            
            <ul className="mt-7 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-foreground">
                  <div className={`flex h-5 w-5 items-center justify-center rounded-full ${plan.popular ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                    <Check className="h-3 w-3" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
            
            <Link to={plan.ctaLink} className="mt-8 block">
              <Button 
                className={`w-full h-11 ${plan.popular ? "shadow-lg shadow-primary/25" : ""}`}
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
