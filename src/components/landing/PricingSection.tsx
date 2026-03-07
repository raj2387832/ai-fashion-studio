import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "Try AI fashion tools with limited generations.",
    features: ["5 generations/month", "All AI tools", "Standard quality", "Community support"],
    cta: "Get Started",
    popular: false,
  },
  {
    name: "Basic",
    price: "$9",
    period: "/month",
    description: "For regular users who need more generations.",
    features: ["50 generations/month", "All AI tools", "High quality output", "Priority support", "Download in HD"],
    cta: "Subscribe Now",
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
    popular: false,
  },
];

export const PricingSection = () => (
  <section id="pricing" className="py-16 lg:py-24">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Simple, Transparent Pricing
        </h2>
        <p className="mt-4 text-muted-foreground">
          Start free, upgrade when you need more. No hidden fees.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            className={`relative rounded-2xl border p-6 ${
              plan.popular
                ? "border-primary bg-card shadow-xl scale-[1.02]"
                : "border-border bg-card"
            }`}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            {plan.popular && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-4 py-1 text-xs font-semibold text-primary-foreground">
                Most Popular
              </div>
            )}
            <h3 className="font-serif text-2xl font-bold text-foreground">{plan.name}</h3>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-4xl font-bold text-foreground">{plan.price}</span>
              <span className="text-muted-foreground">{plan.period}</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{plan.description}</p>
            <ul className="mt-6 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                  <Check className="h-4 w-4 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
            <Link to="/signup" className="mt-6 block">
              <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                {plan.cta}
              </Button>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
