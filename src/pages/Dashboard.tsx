import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shirt, Palette, Image, Camera, TrendingUp, Zap, Download } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const tools = [
  { label: "Clothes Changer", href: "/tools/clothes-changer", icon: Shirt, color: "text-primary" },
  { label: "Outfit Generator", href: "/tools/outfit-generator", icon: Palette, color: "text-accent" },
  { label: "Background Changer", href: "/tools/background-changer", icon: Image, color: "text-primary" },
  { label: "Fashion Photoshoot", href: "/tools/fashion-photoshoot", icon: Camera, color: "text-accent" },
];

const Dashboard = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<any>(null);
  const [generations, setGenerations] = useState<any[]>([]);
  const [planName, setPlanName] = useState("Free");
  const [genLimit, setGenLimit] = useState(5);

  useEffect(() => {
    if (!user) return;

    // Fetch subscription
    supabase.from("user_subscriptions").select("*, plans(*)").eq("user_id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        setSubscription(data);
        setPlanName((data as any).plans?.name || "Free");
        setGenLimit((data as any).plans?.generation_limit || 5);
      }
    });

    // Fetch recent generations
    supabase.from("generations").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5).then(({ data }) => {
      if (data) setGenerations(data);
    });
  }, [user]);

  const gensUsed = subscription?.generations_used || 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Welcome back! Here's your overview.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Zap className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Generations Used</p>
              <p className="text-2xl font-bold text-foreground">{gensUsed} / {genLimit}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Current Plan</p>
              <Badge variant="default" className="text-sm">{planName}</Badge>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Download className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Images</p>
              <p className="text-2xl font-bold text-foreground">{generations.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 font-serif text-xl font-semibold text-foreground">AI Tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map((tool) => (
            <Link key={tool.href} to={tool.href}>
              <Card className="border-border transition-all hover:border-primary/30 hover:shadow-md cursor-pointer">
                <CardContent className="flex flex-col items-center gap-3 p-6 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <tool.icon className={`h-6 w-6 ${tool.color}`} />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{tool.label}</span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Recent Generations</CardTitle>
        </CardHeader>
        <CardContent>
          {generations.length === 0 ? (
            <p className="text-sm text-muted-foreground">No generations yet. Try one of the AI tools above!</p>
          ) : (
            <div className="space-y-3">
              {generations.map((item) => (
                <div key={item.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-muted" />
                    <div>
                      <p className="text-sm font-medium text-foreground">{item.tool_name}</p>
                      <p className="text-xs text-muted-foreground">{new Date(item.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <Badge variant="outline">{item.status}</Badge>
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
