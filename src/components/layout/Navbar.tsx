import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { motion, AnimatePresence } from "framer-motion";

const navLinks = [
  { label: "Features", href: "/#features", isHash: true },
  { label: "Pricing", href: "/pricing", isHash: false },
  { label: "Docs", href: "/docs", isHash: false },
  { label: "Demo", href: "/demo", isHash: false },
];

export const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNavClick = (href: string, isHash: boolean) => {
    setOpen(false);
    if (isHash) {
      const hashPart = href.split("#")[1];
      if (location.pathname === "/") {
        document.getElementById(hashPart)?.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/");
        setTimeout(() => {
          document.getElementById(hashPart)?.scrollIntoView({ behavior: "smooth" });
        }, 300);
      }
    } else {
      navigate(href);
    }
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-border/50 bg-background/80 backdrop-blur-xl shadow-sm"
          : "bg-transparent"
      }`}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container mx-auto flex h-18 items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <span className="font-serif text-xl font-bold text-foreground">
            AI Fashion <span className="text-primary">Studio</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <button
              key={link.href}
              onClick={() => handleNavClick(link.href, link.isHash)}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground font-display tracking-wide"
            >
              {link.label}
            </button>
          ))}
          <ThemeToggle />
          {user ? (
            <Link to="/dashboard">
              <Button size="sm" className="rounded-xl px-6 shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all">
                Dashboard
              </Button>
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="rounded-xl font-display">Log in</Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" className="rounded-xl px-6 shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => setOpen(!open)} className="rounded-xl">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="border-t border-border/50 bg-background/95 backdrop-blur-xl p-6 md:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex flex-col gap-4">
              {navLinks.map((link) => (
                <button
                  key={link.href}
                  onClick={() => handleNavClick(link.href, link.isHash)}
                  className="text-left text-sm font-medium text-muted-foreground font-display tracking-wide"
                >
                  {link.label}
                </button>
              ))}
              <div className="flex gap-2 pt-3">
                {user ? (
                  <Link to="/dashboard" className="flex-1" onClick={() => setOpen(false)}>
                    <Button className="w-full rounded-xl" size="sm">Dashboard</Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="flex-1" onClick={() => setOpen(false)}>
                      <Button variant="outline" className="w-full rounded-xl" size="sm">Log in</Button>
                    </Link>
                    <Link to="/signup" className="flex-1" onClick={() => setOpen(false)}>
                      <Button className="w-full rounded-xl" size="sm">Get Started</Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};
