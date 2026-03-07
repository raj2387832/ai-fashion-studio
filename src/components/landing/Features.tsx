import { motion } from "framer-motion";
import { Shirt, Palette, Image, Camera, Wand2, Zap } from "lucide-react";

const features = [
  {
    icon: Shirt,
    title: "AI Clothes Changer",
    description: "Upload a photo and instantly change the clothing style. Choose from t-shirts, suits, dresses, and more.",
  },
  {
    icon: Palette,
    title: "Outfit Generator",
    description: "Let AI create multiple outfit variations on your photo. Discover styles you never imagined.",
  },
  {
    icon: Image,
    title: "Background Changer",
    description: "Swap backgrounds with studio, street, beach, or luxury settings in one click.",
  },
  {
    icon: Camera,
    title: "Fashion Photoshoot",
    description: "Transform casual photos into professional model-quality fashion images with AI enhancement.",
  },
  {
    icon: Wand2,
    title: "Smart Style Suggestions",
    description: "AI analyzes your photo and suggests trending outfits and color palettes that complement you.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Get results in seconds, not hours. Our optimized AI pipeline ensures rapid transformations.",
  },
];

export const Features = () => (
  <section id="features" className="py-16 lg:py-24 bg-card">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl">
          Everything You Need for AI Fashion
        </h2>
        <p className="mt-4 text-muted-foreground">
          Powerful AI tools designed for fashion enthusiasts, designers, and content creators.
        </p>
      </motion.div>

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, i) => (
          <motion.div
            key={feature.title}
            className="group rounded-xl border border-border bg-background p-6 transition-all hover:border-primary/30 hover:shadow-lg"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.1 }}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <feature.icon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 font-serif text-xl font-semibold text-foreground">{feature.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
