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
    a: "Upload a photo of yourself or a model, select a clothing style, and our AI will generate a new image with the selected outfit applied to the person in the photo. It uses advanced virtual try-on technology.",
  },
  {
    q: "What image formats are supported?",
    a: "We support JPG, PNG, and WebP formats. For best results, use high-resolution images with clear lighting and the full body visible.",
  },
  {
    q: "Can I use my own AI API keys?",
    a: "Yes! You can connect your own API keys from providers like Replicate, Stability AI, or Hugging Face in your profile settings for additional flexibility.",
  },
  {
    q: "How many free generations do I get?",
    a: "The free plan includes 5 AI generations per month. Upgrade to Basic for 50 or Pro for 500 generations monthly.",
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
  <section className="py-20 lg:py-28 bg-card/50">
    <div className="container mx-auto px-4">
      <motion.div
        className="mx-auto max-w-2xl text-center"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
          FAQ
        </span>
        <h2 className="font-serif text-3xl font-bold text-foreground sm:text-4xl lg:text-5xl">
          Frequently Asked Questions
        </h2>
        <p className="mt-4 text-lg text-muted-foreground">Everything you need to know about AI Fashion Studio.</p>
      </motion.div>

      <motion.div
        className="mx-auto mt-12 max-w-2xl"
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
              className="rounded-xl border border-border bg-background px-5 data-[state=open]:border-primary/20 data-[state=open]:shadow-sm transition-all"
            >
              <AccordionTrigger className="text-left text-sm font-semibold text-foreground hover:no-underline py-5">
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
