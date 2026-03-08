import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export const CTASection = () => (
  <section className="py-24 lg:py-36">
    <div className="container mx-auto px-4">
      <motion.div
        className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] p-14 text-center lg:p-20"
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-accent to-fashion-gold animate-gradient opacity-95" />
        
        {/* Noise overlay */}
        <div className="absolute inset-0 noise-overlay" />
        
        {/* Decorative orbs */}
        <div className="absolute -top-32 -right-32 h-80 w-80 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-64 w-64 rounded-full bg-primary-foreground/5 blur-2xl" />

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-[0.05]" style={{
          backgroundImage: `linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

        <div className="relative z-10">
          <motion.div
            initial={{ scale: 0 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", delay: 0.2 }}
            className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-foreground/10 backdrop-blur-sm"
          >
            <Sparkles className="h-8 w-8 text-primary-foreground" />
          </motion.div>

          <h2 className="font-serif text-4xl font-black text-primary-foreground sm:text-5xl lg:text-6xl leading-tight">
            Ready to Transform
            <br />
            Your Fashion?
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-lg text-primary-foreground/80 font-light">
            Join thousands of creators, designers, and fashion enthusiasts using AI to revolutionize their style.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="gap-2 text-base h-14 px-10 rounded-2xl shadow-2xl hover:scale-105 transition-all font-semibold">
                Get Started Free
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button size="lg" variant="ghost" className="text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground h-14 px-10 rounded-2xl font-semibold">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);
