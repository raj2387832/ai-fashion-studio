import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Star, Users, Zap } from "lucide-react";

const socialProof = [
  { icon: Users, label: "10K+ Users", value: "Worldwide" },
  { icon: Zap, label: "500K+", value: "Images Generated" },
  { icon: Star, label: "4.9/5", value: "User Rating" },
];

export const Hero = () => {
  const navigate = useNavigate();

  const scrollToFeatures = () => {
    const el = document.getElementById("features");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden pt-24 pb-16 lg:pt-32 lg:pb-24">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-1/4 h-96 w-96 rounded-full bg-primary/8 blur-[100px]" />
        <div className="absolute bottom-10 right-1/4 h-80 w-80 rounded-full bg-accent/8 blur-[100px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-fashion-gold/5 blur-[120px]" />
      </div>

      <div className="container mx-auto px-4">
        <motion.div
          className="mx-auto max-w-3xl text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <motion.div
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-5 py-2 text-sm font-medium text-primary"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Sparkles className="h-4 w-4" />
            AI-Powered Fashion Transformation
          </motion.div>

          <h1 className="font-serif text-5xl font-bold leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-7xl">
            Transform Your{" "}
            <span className="relative inline-block">
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Style
              </span>
              <motion.span
                className="absolute -bottom-2 left-0 right-0 h-1 rounded-full bg-gradient-to-r from-primary to-accent"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
              />
            </span>{" "}
            with AI
          </h1>

          <motion.p
            className="mt-6 text-lg leading-relaxed text-muted-foreground sm:text-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Upload any photo and watch AI transform your wardrobe. Change outfits, swap backgrounds, 
            and create stunning fashion photoshoots — all in seconds.
          </motion.p>

          <motion.div
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Link to="/signup">
              <Button size="lg" className="gap-2 text-base px-8 h-12 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow">
                Start Creating Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="text-base h-12 px-8" onClick={scrollToFeatures}>
              See How It Works
            </Button>
          </motion.div>

          <motion.p
            className="mt-4 text-sm text-muted-foreground"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            No credit card required · 5 free generations
          </motion.p>
        </motion.div>

        {/* Enhanced preview mockup */}
        <motion.div
          className="mx-auto mt-16 max-w-5xl"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
        >
          <div className="relative">
            <div className="absolute -inset-4 rounded-3xl bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10 blur-2xl" />
            
            <div className="relative rounded-2xl border border-border/60 bg-card shadow-2xl shadow-foreground/5 overflow-hidden">
              <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-3 w-3 rounded-full bg-destructive/50" />
                  <div className="h-3 w-3 rounded-full bg-fashion-gold/50" />
                  <div className="h-3 w-3 rounded-full bg-primary/30" />
                </div>
                <div className="ml-3 flex-1 rounded-md bg-background/80 px-4 py-1 text-xs text-muted-foreground">
                  app.aifashionstudio.com/tools/clothes-changer
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 p-6">
                {[
                  { label: "Original Photo", gradient: "from-rose-100 to-amber-50 dark:from-rose-950/40 dark:to-amber-950/40", icon: "📸" },
                  { label: "AI Processing", gradient: "from-violet-100 to-fuchsia-50 dark:from-violet-950/40 dark:to-fuchsia-950/40", icon: "✨" },
                  { label: "Styled Result", gradient: "from-emerald-100 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40", icon: "👗" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex flex-col items-center gap-3"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 + i * 0.15 }}
                  >
                    <div className={`aspect-[3/4] w-full rounded-xl bg-gradient-to-br ${item.gradient} flex flex-col items-center justify-center gap-2 border border-border/30`}>
                      <span className="text-4xl">{item.icon}</span>
                      <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border bg-muted/30 px-6 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs text-muted-foreground">AI Ready</span>
                </div>
                <div className="flex gap-2">
                  <div className="rounded-md bg-primary/10 px-3 py-1 text-xs font-medium text-primary">T-Shirt</div>
                  <div className="rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">Suit</div>
                  <div className="rounded-md bg-muted px-3 py-1 text-xs text-muted-foreground">Dress</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Social proof stats */}
        <motion.div
          className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
        >
          {socialProof.map((item) => (
            <div key={item.label} className="flex flex-col items-center gap-1 text-center">
              <item.icon className="h-5 w-5 text-primary mb-1" />
              <span className="text-lg font-bold text-foreground sm:text-xl">{item.label}</span>
              <span className="text-xs text-muted-foreground">{item.value}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
