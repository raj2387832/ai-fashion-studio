import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard, Users, CreditCard, Settings, BarChart3,
  Package, Shield, ChevronLeft, Wallet, Droplets, Ticket
} from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/contexts/AuthContext";
import { useDemo } from "@/contexts/DemoContext";
import { DemoBanner } from "@/components/DemoBanner";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCallback } from "react";

const AdminLayout = () => {
  const location = useLocation();
  const { isOwner } = useAuth();
  const { isDemo } = useDemo();

  // In demo mode show all links
  const showAll = isOwner || isDemo;

  const adminLinks = [
    { label: "Overview", href: "/admin", icon: LayoutDashboard, ownerOnly: false },
    { label: "Users", href: "/admin/users", icon: Users, ownerOnly: false },
    { label: "Promo Codes", href: "/admin/promo-codes", icon: Ticket, ownerOnly: false },
    { label: "Plans", href: "/admin/plans", icon: CreditCard, ownerOnly: true },
    { label: "Stripe Settings", href: "/admin/stripe", icon: Wallet, ownerOnly: true },
    { label: "AI Providers", href: "/admin/ai-settings", icon: Settings, ownerOnly: true },
    { label: "Content", href: "/admin/content", icon: Package, ownerOnly: false },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3, ownerOnly: false },
    { label: "Watermark", href: "/admin/watermark", icon: Droplets, ownerOnly: true },
  ];

  const visibleLinks = adminLinks.filter((l) => !l.ownerOnly || showAll);

  return (
    <div className="flex min-h-screen bg-background">
      <DemoBanner />

      <aside className={cn(
        "fixed left-0 z-40 flex h-screen w-64 flex-col border-r border-border bg-card",
        isDemo ? "top-10" : "top-0"
      )}>
        <div className="flex h-16 items-center gap-2 border-b border-border px-4">
          <Shield className="h-5 w-5 text-accent" />
          <span className="font-serif text-lg font-bold text-foreground">Admin Panel</span>
          {isDemo ? (
            <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-primary">Demo</span>
          ) : isOwner ? (
            <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-accent">Owner</span>
          ) : null}
        </div>

        <nav className="flex-1 space-y-1 p-3 overflow-y-auto">
          {visibleLinks.map((link) => {
            const active = location.pathname === link.href;
            return (
              <Link
                key={link.href}
                to={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <link.icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3 space-y-1">
          <div className="flex items-center justify-between px-3">
            <span className="text-xs text-muted-foreground">Theme</span>
            <ThemeToggle />
          </div>
          <Link to={isDemo ? "/" : "/dashboard"} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted">
            <ChevronLeft className="h-4 w-4" />
            {isDemo ? "Exit Demo" : "Back to App"}
          </Link>
        </div>
      </aside>

      <main
        className={cn("ml-64 flex-1 p-6 lg:p-8", isDemo && "mt-10")}
        onClickCapture={isDemo ? (e) => {
          const target = e.target as HTMLElement;
          const isButton = target.closest("button, [role='button']");
          const isLink = target.closest("a[href]");
          const isNav = target.closest("nav, aside");
          const isToggle = target.closest("[data-state]");
          // Allow navigation and theme toggle, block action buttons
          if (isButton && !isNav && !isToggle) {
            const text = (isButton as HTMLElement).textContent?.toLowerCase() || "";
            const safeActions = ["theme", "back", "exit", "view", "close", "cancel"];
            if (!safeActions.some(a => text.includes(a))) {
              e.preventDefault();
              e.stopPropagation();
              toast.info("This action is disabled in demo mode", {
                description: "This is a read-only preview of the admin panel.",
              });
            }
          }
        } : undefined}
        onSubmitCapture={isDemo ? (e) => {
          e.preventDefault();
          e.stopPropagation();
          toast.info("Form submissions are disabled in demo mode", {
            description: "This is a read-only preview of the admin panel.",
          });
        } : undefined}
      >
        <Outlet />
      </main>
    </div>
  );
};

export { AdminLayout };
