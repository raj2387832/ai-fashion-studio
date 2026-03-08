import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shirt, Palette, Image, Camera, TrendingUp, Zap, Download, Wand2, ArrowRight, Sparkles, Eraser } from "lucide-react";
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
  { label: "Object Remover", desc: "Remove unwanted objects from photos", href: "/tools/object-remover", icon: Eraser, gradient: "from-rose-500/15 to-primary/10" },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [generations, setGenerations] = useState<any[]>([]);
  const [planName, setPlanName] = useState("Free");
  const [genLimit, setGenLimit] = useState(5);

  const [totalGenerations, setTotalGenerations] = useState(0);

  const fetchSubscription = async () => {
    if (!user) return;
    const { data } = await supabase.from("user_subscriptions").select("*, plans(*)").eq("user_id", user.id).maybeSingle();
    if (data) {
      setSubscription(data);
      setPlanName((data as any).plans?.name || "Free");
      setGenLimit((data as any).plans?.generation_limit || 5);
    }
  };

  const fetchGenerations = async () => {
    if (!user) return;
    const { count } = await supabase.from("generations").select("id", { count: "exact", head: true }).eq("user_id", user.id);
    setTotalGenerations(count || 0);

    const { data } = await supabase.from("generations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10);
    if (data) setGenerations(data);
  };

  useEffect(() => {
    if (!user) return;
    fetchSubscription();
    fetchGenerations();

    // Realtime subscription for live usage updates
    const subChannel = supabase
      .channel('dashboard-sub')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'user_subscriptions', filter: `user_id=eq.${user.id}` }, () => {
        fetchSubscription();
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'generations', filter: `user_id=eq.${user.id}` }, () => {
        fetchGenerations();
      })
      .subscribe();

    return () => { supabase.removeChannel(subChannel); };
  }, [user]);

  const gensUsed = subscription?.generations_used || 0;
  const pctUsed = genLimit > 0 ? Math.min((gensUsed / genLimit) * 100, 100) : 0;

  return (
    <div className="space-y-10">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <span className="editorial-label">Welcome back</span>
        <h1 className="font-serif text-4xl font-bold text-foreground mt-2">
          {user?.user_metadata?.full_name ? `Hello, ${user.user_metadata.full_name}` : "Dashboard"}
        </h1>
        <p className="mt-2 text-muted-foreground text-lg font-light">Here's your creative overview.</p>
      </motion.div>

      {/* Stats Row */}
      <div className="grid gap-5 sm:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-border rounded-2xl overflow-hidden group hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-display uppercase tracking-[0.15em] text-muted-foreground">Generations</p>
                  <p className="text-3xl font-bold text-foreground mt-2 font-serif">{gensUsed} <span className="text-base font-normal text-muted-foreground">/ {genLimit}</span></p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 group-hover:bg-primary/20 transition-colors">
                  <Zap className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div className="mt-4 h-2 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${pctUsed >= 90 ? "bg-destructive" : pctUsed >= 70 ? "bg-yellow-500" : "bg-gradient-to-r from-primary to-accent"}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${pctUsed}%` }}
                  transition={{ duration: 1, delay: 0.5 }}
                />
              </div>
              {pctUsed >= 80 && (
                <p className="text-xs text-destructive mt-2 font-medium">
                  {gensUsed >= genLimit ? "Limit reached — " : "Running low — "}
                  <Link to="/billing" className="underline hover:text-destructive/80">Upgrade your plan</Link>
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-border rounded-2xl overflow-hidden group hover:shadow-lg hover:shadow-accent/5 transition-all duration-300">
            <CardContent className="flex items-center gap-5 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent/10 group-hover:bg-accent/20 transition-colors">
                <TrendingUp className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-xs font-display uppercase tracking-[0.15em] text-muted-foreground">Current Plan</p>
                <Badge variant="default" className="mt-2 text-sm rounded-lg px-3">{planName}</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-border rounded-2xl overflow-hidden group hover:shadow-lg hover:shadow-fashion-gold/5 transition-all duration-300">
            <CardContent className="flex items-center gap-5 p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-fashion-gold/15 group-hover:bg-fashion-gold/25 transition-colors">
                <Download className="h-5 w-5 text-fashion-gold" />
              </div>
              <div>
                <p className="text-xs font-display uppercase tracking-[0.15em] text-muted-foreground">Total Images</p>
                <p className="text-3xl font-bold text-foreground mt-2 font-serif">{totalGenerations}</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* AI Tools Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-serif text-2xl font-bold text-foreground">AI Tools</h2>
          <span className="editorial-label">{tools.length} available</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {tools.map((tool, i) => (
            <motion.div
              key={tool.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              <Link to={tool.href}>
                <Card className="group cursor-pointer h-full rounded-2xl border-border hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
                  <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${tool.gradient} transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/10`}>
                      <tool.icon className="h-7 w-7 text-primary" />
                    </div>
                    <div>
                      <span className="text-sm font-bold text-foreground">{tool.label}</span>
                      <p className="text-[11px] text-muted-foreground mt-1">{tool.desc}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-primary transition-all duration-300" />
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Generations */}
      <Card className="rounded-2xl border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-2xl">Recent Generations</CardTitle>
            {generations.length > 0 && (
              <span className="editorial-label">{generations.length} results</span>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {generations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted/50 mb-4">
                <Sparkles className="h-7 w-7 text-muted-foreground/30" />
              </div>
              <p className="text-sm text-muted-foreground font-medium">No generations yet.</p>
              <p className="text-xs text-muted-foreground/70 mt-1.5">Try one of the AI tools above to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {generations.map((item, i) => (
                <motion.div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-border p-4 hover:bg-muted/30 transition-all duration-200 hover:shadow-sm"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <div className="flex items-center gap-4">
                    {item.output_url ? (
                      <img src={item.output_url} alt="" className="h-12 w-12 rounded-xl object-cover" />
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                        <Wand2 className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-semibold text-foreground capitalize">{item.tool_name.replace(/-/g, " ")}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant={item.status === "completed" ? "default" : "outline"} className="rounded-lg">{item.status}</Badge>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
