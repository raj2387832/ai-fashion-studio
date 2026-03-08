import { motion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Star, Users, Zap, Play } from "lucide-react";
import { useRef } from "react";

const socialProof = [
  { icon: Users, label: "10K+", value: "Active Users" },
  { icon: Zap, label: "500K+", value: "AI Generations" },
  { icon: Star, label: "4.9/5", value: "User Rating" },
];

const floatingStyles = [
  { label: "Streetwear", delay: 0, x: -180, y: -60 },
  { label: "Haute Couture", delay: 1.2, x: 160, y: -40 },
  { label: "Minimalist", delay: 2.4, x: -140, y: 80 },
  { label: "Avant-Garde", delay: 0.8, x: 200, y: 60 },
];

export const Hero = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <section ref={ref} className="relative overflow-hidden pt-28 pb-20 lg:pt-40 lg:pb-32 min-h-[100vh]">
      {/* Animated gradient orbs */}
      <motion.div className="absolute inset-0 -z-10" style={{ y: backgroundY }}>
        <div className="absolute top-10 left-[10%] h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px] animate-[pulse-glow_6s_ease-in-out_infinite]" />
        <div className="absolute top-[20%] right-[5%] h-[400px] w-[400px] rounded-full bg-accent/10 blur-[100px] animate-[pulse-glow_8s_ease-in-out_infinite_1s]" />
        <div className="absolute bottom-[10%] left-[30%] h-[600px] w-[600px] rounded-full bg-fashion-gold/8 blur-[140px] animate-[pulse-glow_10s_ease-in-out_infinite_2s]" />
      </motion.div>

      {/* Grid pattern overlay */}
      <div className="absolute inset-0 -z-10 opacity-[0.02]" style={{
        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
        backgroundSize: '60px 60px'
      }} />

      <motion.div className="container mx-auto px-4" style={{ opacity }}>
        <div className="mx-auto max-w-5xl text-center relative">
          {/* Floating style tags */}
          {floatingStyles.map((style, i) => (
            <motion.div
              key={style.label}
              className="absolute hidden lg:flex items-center gap-1.5 rounded-full glass-card px-4 py-2 text-xs font-display tracking-wide text-muted-foreground"
              style={{ left: `calc(50% + ${style.x}px)`, top: `calc(30% + ${style.y}px)` }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.7, scale: 1 }}
              transition={{ delay: 1.5 + style.delay * 0.3, duration: 0.5 }}
            >
              <div className="h-1.5 w-1.5 rounded-full bg-primary" />
              {style.label}
            </motion.div>
          ))}

          <motion.div
            className="mb-8 inline-flex items-center gap-2 rounded-full premium-border bg-primary/5 px-6 py-2.5 text-sm font-medium text-primary"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Sparkles className="h-4 w-4 animate-[pulse-glow_2s_ease-in-out_infinite]" />
            <span className="font-display tracking-wide">AI-Powered Fashion Platform</span>
          </motion.div>

          <motion.h1
            className="font-serif text-5xl font-black leading-[1.05] tracking-tight text-foreground sm:text-7xl lg:text-8xl xl:text-9xl"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <span className="block">Transform</span>
            <span className="block mt-2">
              Your{" "}
              <span className="relative inline-block">
                <span className="gradient-text">Style</span>
                <motion.span
                  className="absolute -bottom-3 left-0 right-0 h-1.5 rounded-full bg-gradient-to-r from-primary via-accent to-fashion-gold"
                  initial={{ scaleX: 0, originX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1, delay: 0.8, ease: "easeOut" }}
                />
              </span>
            </span>
          </motion.h1>

          <motion.p
            className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl lg:text-2xl font-light"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          >
            Upload any photo. Watch AI transform your wardrobe, swap backgrounds, 
            and create stunning fashion photoshoots — <span className="text-foreground font-medium">all in seconds.</span>
          </motion.p>

          <motion.div
            className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Link to="/signup">
              <Button size="lg" className="gap-2 text-base px-10 h-14 rounded-2xl shadow-xl shadow-primary/25 hover:shadow-primary/40 transition-all hover:scale-105 font-semibold">
                Start Creating Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="text-base h-14 px-10 rounded-2xl gap-2 hover:scale-105 transition-all"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              <Play className="h-4 w-4" />
              See How It Works
            </Button>
          </motion.div>

          <motion.p
            className="mt-5 text-sm text-muted-foreground font-display tracking-wide"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            No credit card required · 5 free generations · Cancel anytime
          </motion.p>
        </div>

        {/* Premium browser mockup */}
        <motion.div
          className="mx-auto mt-20 max-w-5xl"
          initial={{ opacity: 0, y: 80, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1.2, delay: 0.5, ease: "easeOut" }}
          style={{ perspective: 1200 }}
        >
          <div className="relative group">
            <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-primary/20 via-accent/20 to-fashion-gold/20 blur-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-700" />
            <div className="absolute -inset-px rounded-[22px] bg-gradient-to-r from-primary/30 via-accent/20 to-fashion-gold/30 opacity-60" />
            
            <div className="relative rounded-[20px] bg-card shadow-2xl overflow-hidden">
              {/* Browser bar */}
              <div className="flex items-center gap-2 border-b border-border bg-muted/50 px-5 py-3.5">
                <div className="flex gap-2">
                  <div className="h-3 w-3 rounded-full bg-destructive/60 hover:bg-destructive transition-colors" />
                  <div className="h-3 w-3 rounded-full bg-fashion-gold/60 hover:bg-fashion-gold transition-colors" />
                  <div className="h-3 w-3 rounded-full bg-primary/40 hover:bg-primary transition-colors" />
                </div>
                <div className="ml-4 flex-1 rounded-lg bg-background/80 px-4 py-1.5 text-xs text-muted-foreground font-display tracking-wide">
                  app.aifashionstudio.com/tools
                </div>
              </div>
              
              {/* Content */}
              <div className="grid grid-cols-3 gap-6 p-8">
                {[
                  { label: "Upload Photo", gradient: "from-primary/15 to-accent/10", icon: "📸", step: "01" },
                  { label: "AI Processing", gradient: "from-accent/15 to-fashion-gold/10", icon: "✨", step: "02" },
                  { label: "Download Result", gradient: "from-fashion-gold/15 to-primary/10", icon: "👗", step: "03" },
                ].map((item, i) => (
                  <motion.div
                    key={item.label}
                    className="flex flex-col items-center gap-3"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1 + i * 0.2 }}
                  >
                    <div className="relative w-full">
                      <span className="absolute -top-2 -left-1 font-display text-[10px] tracking-[0.2em] uppercase text-muted-foreground/60 z-10">Step {item.step}</span>
                      <div className={`aspect-[3/4] w-full rounded-2xl bg-gradient-to-br ${item.gradient} flex flex-col items-center justify-center gap-3 border border-border/30 hover:border-primary/30 transition-all duration-500 hover:shadow-lg group/card`}>
                        <motion.span 
                          className="text-5xl"
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                        >
                          {item.icon}
                        </motion.span>
                        <span className="text-xs font-display tracking-wider uppercase text-muted-foreground">{item.label}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Status bar */}
              <div className="flex items-center justify-between border-t border-border bg-muted/30 px-6 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                  <span className="text-xs text-muted-foreground font-display tracking-wide">AI Ready</span>
                </div>
                <div className="flex gap-2">
                  {["T-Shirt", "Suit", "Dress", "Casual"].map((s, i) => (
                    <div key={s} className={`rounded-lg px-3 py-1 text-xs font-display tracking-wide ${i === 0 ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Social proof with animated counters */}
        <motion.div
          className="mx-auto mt-20 grid max-w-3xl grid-cols-3 gap-8"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
        >
          {socialProof.map((item, i) => (
            <motion.div
              key={item.label}
              className="group flex flex-col items-center gap-2 text-center rounded-2xl glass-card p-6 hover:scale-105 transition-transform duration-300"
              whileHover={{ y: -4 }}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <span className="text-2xl font-bold text-foreground sm:text-3xl font-serif">{item.label}</span>
              <span className="text-xs text-muted-foreground font-display tracking-wider uppercase">{item.value}</span>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </section>
  );
};
