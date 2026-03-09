import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

const footerLinks = {
  Product: [
    { label: "Features", href: "/#features" },
    { label: "Pricing", href: "/pricing" },
    { label: "Documentation", href: "/docs" },
    { label: "AI Tools", href: "/dashboard" },
  ],
  Company: [
    { label: "About", href: "/" },
    { label: "Blog", href: "/" },
    { label: "Contact", href: "/" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/" },
    { label: "Terms of Service", href: "/" },
    { label: "Refund Policy", href: "/" },
  ],
};

export const Footer = () => (
  <footer className="relative border-t border-border">
    <div className="absolute inset-0 bg-card/50" />
    <div className="container mx-auto px-4 py-16 relative">
      <div className="grid gap-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <span className="font-serif text-lg font-bold text-foreground">
              AI Fashion <span className="text-primary">Studio</span>
            </span>
          </Link>
          <p className="mt-5 text-sm leading-relaxed text-muted-foreground max-w-xs">
            Transform your fashion photos with AI-powered styling tools. Upload, style, download — it's that easy.
          </p>
        </div>
        {Object.entries(footerLinks).map(([title, links]) => (
          <div key={title}>
            <h4 className="editorial-label mb-5">{title}</h4>
            <ul className="space-y-3">
              {links.map((link) => (
                <li key={link.label}>
                  {link.href.includes("#") ? (
                    <a href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                      {link.label}
                    </a>
                  ) : (
                    <Link to={link.href} className="text-sm text-muted-foreground transition-colors hover:text-primary">
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 sm:flex-row">
        <p className="text-sm text-muted-foreground font-display tracking-wide">
          © {new Date().getFullYear()} AI Fashion Studio. All rights reserved.
        </p>
        <div className="flex gap-6">
          {["Twitter", "Instagram", "LinkedIn"].map((s) => (
            <span key={s} className="text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer font-display tracking-wide">{s}</span>
          ))}
        </div>
      </div>
    </div>
  </footer>
);
