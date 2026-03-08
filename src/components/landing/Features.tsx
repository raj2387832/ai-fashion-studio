import { motion } from "framer-motion";
import { Shirt, Palette, Image, Camera, Wand2, Zap } from "lucide-react";

const features = [
  {
    icon: Shirt,
    title: "AI Clothes Changer",
    description: "Upload a photo and instantly change the clothing style. Choose from t-shirts, suits, dresses, and more.",
    badge: "Most Popular",
  },
  {
    icon: Palette,
    title: "Outfit Generator",
    description: "Let AI create multiple outfit variations on your photo. Discover styles you never imagined.",
    badge: null,
  },
  {
    icon: Image,
    title: "Background Changer",
    description: "Swap backgrounds with studio, street, beach, or luxury settings in one click.",
    badge: null,
  },
  {
    icon: Camera,
    title: "Fashion Photoshoot",
    description: "Transform casual photos into model-quality shoots with AI poses, lighting presets, and editorial styles.",
    badge: "Upgraded",
  },
  {
    icon: Wand2,
    title: "AI Image Generator",
    description: "Create fashion imagery from text prompts or apply artistic styles like Pop Art, Cyberpunk, and Watercolor to your photos.",
    badge: "New",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Get results in seconds, not hours. Our optimized AI pipeline ensures rapid transformations.",
    badge: null,
  },
];

export const Features = () => (
  <section id="features" className="py-20 lg:py-28 bg-card/50">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          Powerful Tools
        </span>
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
          Everything You Need for{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">AI Fashion</span>
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">
          Powerful AI tools designed for fashion enthusiasts, designers, and content creators.
        </p>
      </motion.div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            className="group relative rounded-2xl border border-border bg-background p-7 transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            {feature.badge && (
              <span className="absolute -top-2.5 right-4 rounded-full bg-primary px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                {feature.badge}
              </span>
            )}
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 text-primary transition-all duration-300 group-hover:from-primary group-hover:to-primary group-hover:text-primary-foreground group-hover:shadow-lg group-hover:shadow-primary/25">
              <feature.icon className="h-7 w-7" />
            </div>
            <h3 className="mt-5 font-serif text-xl font-semibold text-foreground">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
