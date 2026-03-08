import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Kim",
    role: "Fashion Blogger",
    text: "AI Fashion Studio has completely transformed my content creation. I can visualize outfit ideas in seconds instead of spending hours on photoshoots!",
    rating: 5,
    avatar: "SK",
    gradient: "from-primary/20 to-accent/20",
  },
  {
    name: "Michael Torres",
    role: "E-commerce Owner",
    text: "The clothes changer tool saves me thousands on product photography. Absolutely game-changing for my online store.",
    rating: 5,
    avatar: "MT",
    gradient: "from-accent/20 to-fashion-gold/20",
  },
  {
    name: "Priya Rajput",
    role: "Fashion Designer",
    text: "I use the outfit generator to prototype ideas before production. It's like having an AI design assistant that never sleeps.",
    rating: 5,
    avatar: "PR",
    gradient: "from-fashion-gold/20 to-primary/20",
  },
];

export const Testimonials = () => (
  <section className="relative py-24 lg:py-36 overflow-hidden">
    <div className="absolute inset-0 bg-card/50" />
    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

    {/* Decorative element */}
    <div className="absolute top-20 right-[10%] h-[300px] w-[300px] rounded-full bg-fashion-gold/5 blur-[100px]" />
    <div className="absolute bottom-20 left-[10%] h-[300px] w-[300px] rounded-full bg-accent/5 blur-[100px]" />

    <div className="container mx-auto px-4 relative">
      <motion.div
        className="mx-auto max-w-3xl text-center mb-16"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <span className="editorial-label mb-6 inline-block">
          — What People Say —
        </span>
        <h2 className="font-serif text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
          Loved by <span className="gradient-text">Creators</span>
        </h2>
        <p className="mt-6 text-lg text-muted-foreground">
          Join thousands of creators who trust AI Fashion Studio.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="group relative rounded-2xl border border-border bg-background p-8 transition-all duration-500 hover:border-primary/20 hover:-translate-y-2"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.12 }}
            whileHover={{
              boxShadow: "0 25px 50px -12px hsl(var(--primary) / 0.08)"
            }}
          >
            {/* Decorative quote */}
            <div className="absolute top-6 right-6 h-12 w-12 rounded-xl bg-muted/50 flex items-center justify-center">
              <Quote className="h-5 w-5 text-muted-foreground/30" />
            </div>

            <div className="flex gap-1 mb-6">
              {Array.from({ length: t.rating }).map((_, j) => (
                <Star key={j} className="h-4 w-4 fill-fashion-gold text-fashion-gold" />
              ))}
            </div>

            <p className="text-sm leading-relaxed text-foreground/90 italic">"{t.text}"</p>

            <div className="mt-8 flex items-center gap-4 border-t border-border pt-6">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${t.gradient} font-serif text-sm font-bold text-primary transition-transform group-hover:scale-110`}>
                {t.avatar}
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">{t.name}</p>
                <p className="text-xs text-muted-foreground font-display tracking-wide">{t.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
