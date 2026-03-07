import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

export const CTASection = () => (
  <section className="py-20 lg:py-28">
    <div className="container mx-auto px-4">
      <motion.div
        className="relative mx-auto max-w-4xl overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-accent p-12 text-center lg:p-16"
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-primary-foreground/10 blur-xl" />
        <div className="absolute -bottom-20 -left-20 h-60 w-60 rounded-full bg-primary-foreground/10 blur-xl" />

        <div className="relative">
          <Sparkles className="mx-auto mb-4 h-10 w-10 text-primary-foreground/80" />
          <h2 className="font-serif text-3xl font-bold text-primary-foreground sm:text-4xl lg:text-5xl">
            Ready to Transform Your Fashion?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-primary-foreground/80">
            Join thousands of creators, designers, and fashion enthusiasts using AI to revolutionize their style.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="gap-2 text-base h-12 px-8 shadow-xl">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button size="lg" variant="ghost" className="text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground h-12 px-8">
                View Pricing
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  </section>
);
