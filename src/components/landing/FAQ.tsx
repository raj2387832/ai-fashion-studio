import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { motion } from "framer-motion";

const faqs = [
  {
    q: "How does the AI Clothes Changer work?",
    a: "Upload a photo of yourself or a model, select a clothing style, and our AI will generate a new image with the selected outfit applied. It uses advanced virtual try-on technology to keep your face and proportions while changing only the clothing.",
  },
  {
    q: "What image formats are supported?",
    a: "We support JPG, PNG, and WebP formats. For best results, use high-resolution images with clear lighting and the full body visible.",
  },
  {
    q: "How does the Image Generator work?",
    a: "The Image Generator has two modes: Text-to-Image lets you describe any fashion image and AI creates it from scratch. Style Transfer lets you upload a photo and apply artistic styles like Pop Art, Watercolor, or Cyberpunk.",
  },
  {
    q: "Do I need to set up any API keys?",
    a: "No! All AI tools work out of the box with built-in AI. The platform admin handles all API provider configuration — users just upload photos and generate. No technical setup required.",
  },
  {
    q: "How many free generations do I get?",
    a: "The free plan includes 5 AI generations per month. Upgrade to Basic for 50 or Pro for 500 generations monthly.",
  },
  {
    q: "What are the Fashion Photoshoot options?",
    a: "The Fashion Photoshoot tool lets you choose a photoshoot style (Editorial, Glamour, Avant-Garde, etc.), a pose suggestion, and a lighting preset to create professional-quality fashion images.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes, you can cancel your subscription at any time from your billing settings. You'll continue to have access until the end of your billing period.",
  },
  {
    q: "Is my data safe?",
    a: "Absolutely. All uploaded images are encrypted and stored securely. We never share your data with third parties, and you can delete your images at any time.",
  },
];

export const FAQ = () => (
  <section className="relative py-24 lg:py-36 overflow-hidden">
    <div className="absolute inset-0 bg-card/50" />
    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />

    <div className="container mx-auto px-4 relative">
      <motion.div
        className="mx-auto max-w-3xl text-center mb-16"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <span className="editorial-label mb-6 inline-block">
          — FAQ —
        </span>
        <h2 className="font-serif text-4xl font-bold text-foreground sm:text-5xl lg:text-6xl">
          Frequently Asked <span className="gradient-text">Questions</span>
        </h2>
        <p className="mt-6 text-lg text-muted-foreground">
          Everything you need to know about AI Fashion Studio.
        </p>
      </motion.div>

      <motion.div
        className="mx-auto max-w-2xl"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
      >
        <Accordion type="single" collapsible className="space-y-3">
          {faqs.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="rounded-2xl border border-border bg-background px-6 data-[state=open]:border-primary/20 data-[state=open]:shadow-lg data-[state=open]:shadow-primary/5 transition-all duration-300"
            >
              <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline py-5 hover:text-primary transition-colors">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed text-muted-foreground pb-5">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </motion.div>
    </div>
  </section>
);
