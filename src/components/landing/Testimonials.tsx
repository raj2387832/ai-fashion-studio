import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Kim",
    role: "Fashion Blogger",
    text: "AI Fashion Studio has completely transformed my content creation. I can visualize outfit ideas in seconds instead of spending hours on photoshoots!",
    rating: 5,
    avatar: "SK",
  },
  {
    name: "Michael Torres",
    role: "E-commerce Owner",
    text: "The clothes changer tool saves me thousands on product photography. Absolutely game-changing for my online store.",
    rating: 5,
    avatar: "MT",
  },
  {
    name: "Priya Rajput",
    role: "Fashion Designer",
    text: "I use the outfit generator to prototype ideas before production. It's like having an AI design assistant that never sleeps.",
    rating: 5,
    avatar: "PR",
  },
];

export const Testimonials = () => (
  <section className="py-20 lg:py-28 bg-card/50">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <span className="mb-4 inline-block rounded-full bg-fashion-gold/15 px-4 py-1.5 text-sm font-medium text-foreground">
          ⭐ Testimonials
        </span>
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
          Loved by Creators
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">See what our users are saying about AI Fashion Studio.</p>
      </motion.div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="relative rounded-2xl border border-border bg-background p-7 transition-all hover:shadow-lg hover:shadow-primary/5"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <Quote className="absolute top-6 right-6 h-8 w-8 text-muted/40" />
            <div className="flex gap-0.5">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-fashion-gold text-fashion-gold" />
              ))}
            </div>
            <p className="mt-5 text-sm leading-relaxed text-foreground">"{t.text}"</p>
            <div className="mt-6 flex items-center gap-3 border-t border-border pt-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-primary/20 to-accent/20 font-serif text-sm font-bold text-primary">
                {t.avatar}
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
