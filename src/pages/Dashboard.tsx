import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shirt, Palette, Image, Camera, TrendingUp, Zap, Download, Wand2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";

const tools = [
  { label: "Clothes Changer", desc: "Swap clothing styles instantly", href: "/tools/clothes-changer", icon: Shirt, gradient: "from-primary/20 to-accent/10" },
  { label: "Outfit Generator", desc: "AI outfit variations", href: "/tools/outfit-generator", icon: Palette, gradient: "from-accent/20 to-primary/10" },
  { label: "Background Changer", desc: "Replace photo backgrounds", href: "/tools/background-changer", icon: Image, gradient: "from-primary/15 to-fashion-gold/15" },
  { label: "Fashion Photoshoot", desc: "Professional AI photoshoots", href: "/tools/fashion-photoshoot", icon: Camera, gradient: "from-accent/15 to-primary/15" },
  { label: "Image Generator", desc: "Text-to-image & style transfer", href: "/tools/image-generator", icon: Wand2, gradient: "from-fashion-gold/20 to-accent/10" },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [generations, setGenerations] = useState<any[]>([]);
  const [planName, setPlanName] = useState("Free");
  const [genLimit, setGenLimit] = useState(5);

  useEffect(() => {
    if (!user) return;

    supabase.from("user_subscriptions").select("*, plans(*)").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setSubscription(data);
        setPlanName((data as any).plans?.name || "Free");
        setGenLimit((data as any).plans?.generation_limit || 5);
      }
    });

    supabase.from("generations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10).then(({ data }) => {
      if (data) setGenerations(data);
    });
  }, [user]);

  const gensUsed = subscription?.generations_used || 0;
  const pctUsed = genLimit > 0 ? Math.min((gensUsed / genLimit) * 100, 100) : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div>
        <span className="editorial-label">Welcome back</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-1">
          {user?.user_metadata?.full_name ? `Hello, ${user.user_metadata.full_name}` : "Dashboard"}
        </h1>
        <p className="mt-1 text-muted-foreground">Here's your creative overview.</p>
      </div>

      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border editorial-card">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-display uppercase tracking-wider text-muted-foreground">Generations</p>
                <p className="text-2xl font-bold text-foreground mt-1">{gensUsed} <span className="text-sm font-normal text-muted-foreground">/ {genLimit}</span></p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                <Zap className="h-5 w-5 text-primary" />
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pctUsed}%` }} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border editorial-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
              <TrendingUp className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs font-display uppercase tracking-wider text-muted-foreground">Current Plan</p>
              <Badge variant="default" className="mt-1 text-sm">{planName}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border editorial-card">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-fashion-gold/15">
              <Download className="h-5 w-5 text-fashion-gold" />
            </div>
            <div>
              <p className="text-xs font-display uppercase tracking-wider text-muted-foreground">Total Images</p>
              <p className="text-2xl font-bold text-foreground mt-1">{generations.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Tools Grid */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-serif text-xl font-semibold text-foreground">AI Tools</h2>
          <span className="editorial-label">{tools.length} available</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tools.map((tool, i) => (
            <motion.div
              key={tool.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={tool.href}>
                <Card className="editorial-card group cursor-pointer h-full">
                  <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg`}>
                      <tool.icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <span className="text-sm font-semibold text-foreground">{tool.label}</span>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{tool.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-primary transition-all" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Generations */}
      <Card className="editorial-card">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-xl">Recent Generations</CardTitle>
            {generations.length > 0 && (
              <span className="editorial-label">{generations.length} results</span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {generations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Wand2 className="h-10 w-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No generations yet.</p>
              <p className="text-xs text-muted-foreground/70 mt-1">Try one of the AI tools above to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {generations.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-border p-3 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    {item.output_url ? (
                      <img src={item.output_url} alt="" className="h-10 w-10 rounded-lg object-cover" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Wand2 className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-foreground capitalize">{item.tool_name.replace(/-/g, " ")}</p>
                      <p className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant={item.status === "completed" ? "default" : "outline"}>{item.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
