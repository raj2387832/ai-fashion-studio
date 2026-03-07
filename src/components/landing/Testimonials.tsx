import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah K.",
    role: "Fashion Blogger",
    text: "AI Fashion Studio has completely transformed my content creation. I can visualize outfit ideas in seconds!",
    rating: 5,
  },
  {
    name: "Michael T.",
    role: "E-commerce Owner",
    text: "The clothes changer tool saves me thousands on product photography. Absolutely game-changing for my store.",
    rating: 5,
  },
  {
    name: "Priya R.",
    role: "Fashion Designer",
    text: "I use the outfit generator to prototype ideas before production. It's like having an AI design assistant.",
    rating: 5,
  },
];

export const Testimonials = () => (
  <section className="py-16 lg:py-24 bg-card">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Loved by Creators
        </h2>
        <p className="mt-4 text-muted-foreground">See what our users are saying about AI Fashion Studio.</p>
      </motion.div>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="rounded-xl border border-border bg-background p-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <div className="flex gap-1">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-fashion-gold text-fashion-gold" />
              ))}
            </div>
            <p className="mt-4 text-sm text-foreground leading-relaxed">"{t.text}"</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-serif text-sm font-bold text-primary">
                {t.name[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
