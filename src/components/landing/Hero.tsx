import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export const Hero = () => (
  <section className="relative overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24">
    {/* Decorative background */}
    <div className="absolute inset-0 -z-10">
      <div className="absolute top-20 left-1/4 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute bottom-10 right-1/4 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
    </div>

    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-3xl text-center"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-sm text-muted-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          AI-Powered Fashion Transformation
        </div>

        <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          Transform Your Style with{" "}
          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Fashion Studio
          </span>
        </h1>

        <p className="mt-6 text-lg text-muted-foreground sm:text-xl">
          Upload any photo and watch AI transform your wardrobe. Change outfits, swap backgrounds, 
          and create stunning fashion photoshoots — all in seconds.
        </p>

        <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
          <Link to="/signup">
            <Button size="lg" className="gap-2 text-base">
              Start Creating Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link to="/#features">
            <Button variant="outline" size="lg" className="text-base">
              See How It Works
            </Button>
          </Link>
        </div>

        <p className="mt-4 text-sm text-muted-foreground">
          No credit card required · 5 free generations
        </p>
      </motion.div>

      {/* Preview mockup */}
      <motion.div
        className="mx-auto mt-12 max-w-4xl"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <div className="relative rounded-2xl border border-border bg-card p-2 shadow-2xl">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2">
            <div className="h-3 w-3 rounded-full bg-destructive/60" />
            <div className="h-3 w-3 rounded-full bg-fashion-gold/60" />
            <div className="h-3 w-3 rounded-full bg-green-400/60" />
          </div>
          <div className="grid grid-cols-3 gap-3 p-4">
            {["Original Photo", "AI Styled", "Final Result"].map((label, i) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className="aspect-[3/4] w-full rounded-lg bg-gradient-to-br from-muted to-secondary flex items-center justify-center">
                  <span className="text-xs text-muted-foreground font-medium">{label}</span>
                </div>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);
