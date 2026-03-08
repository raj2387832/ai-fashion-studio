import { motion, useInView } from "framer-motion";
import { Shirt, Palette, Image, Camera, Wand2, Zap, ArrowUpRight } from "lucide-react";
import { useRef } from "react";

const features = [
  {
    icon: Shirt,
    title: "AI Clothes Changer",
    description: "Upload a photo and instantly swap clothing styles. Choose from admin-curated collections or custom prompts.",
    badge: "Most Popular",
    color: "primary",
  },
  {
    icon: Palette,
    title: "Outfit Generator",
    description: "Let AI create multiple outfit variations on your photo. Discover styles you never imagined.",
    badge: null,
    color: "accent",
  },
  {
    icon: Image,
    title: "Background Changer",
    description: "Swap backgrounds with studio, street, beach, or luxury settings in one click.",
    badge: null,
    color: "fashion-gold",
  },
  {
    icon: Camera,
    title: "Fashion Photoshoot",
    description: "Transform casual photos into model-quality shoots with AI poses, lighting presets, and editorial styles.",
    badge: "Upgraded",
    color: "accent",
  },
  {
    icon: Wand2,
    title: "AI Image Generator",
    description: "Create fashion imagery from text prompts or apply artistic styles like Pop Art, Cyberpunk, and more.",
    badge: "New",
    color: "primary",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Get results in seconds, not hours. Our optimized AI pipeline ensures rapid transformations.",
    badge: null,
    color: "fashion-gold",
  },
];

export const Features = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="features" className="relative py-24 lg:py-36 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-card/50" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      <div className="container mx-auto px-4 relative" ref={ref}>
        <motion.div
          className="mx-auto max-w-3xl text-center mb-20"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="editorial-label mb-6 inline-block">
            — Powerful Tools —
          </span>
          <h2 className="font-serif text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl leading-tight">
            Everything You Need for{" "}
            <span className="gradient-text">AI Fashion</span>
          </h2>
          <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto">
            Professional-grade AI tools for fashion enthusiasts, designers, and content creators.
          </p>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              className="group relative rounded-2xl border border-border bg-background p-8 transition-all duration-500 hover:border-primary/30 hover:-translate-y-2 overflow-hidden"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{
                boxShadow: "0 25px 50px -12px hsl(var(--primary) / 0.1)"
              }}
            >
              {/* Hover gradient overlay */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-br from-primary/[0.03] to-accent/[0.03]" />
              
              {feature.badge && (
                <span className="absolute -top-px right-6 rounded-b-lg bg-gradient-to-r from-primary to-accent px-4 py-1.5 text-[10px] font-display font-bold uppercase tracking-[0.15em] text-primary-foreground shadow-lg shadow-primary/20">
                  {feature.badge}
                </span>
              )}

              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/5 text-primary transition-all duration-500 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-primary/10 group-hover:from-primary group-hover:to-accent group-hover:text-primary-foreground">
                  <feature.icon className="h-7 w-7" />
                </div>
                
                <div className="mt-6 flex items-start justify-between">
                  <h3 className="font-serif text-xl font-bold text-foreground">{feature.title}</h3>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-primary transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
