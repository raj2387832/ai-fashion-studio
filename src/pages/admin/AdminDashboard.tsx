import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, CreditCard, Zap, TrendingUp, Activity, ArrowUpRight, Ticket, Clock, Eye } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useDemo } from "@/contexts/DemoContext";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

interface RecentGen {
  id: string;
  tool_name: string;
  status: string;
  created_at: string;
  user_id: string;
}

const DEMO_STATS = {
  userCount: 247,
  genCount: 3842,
  activeSubs: 89,
  promoCount: 5,
  todayGens: 128,
  recentGens: [
    { id: "1", tool_name: "clothes-changer", status: "completed", created_at: new Date().toISOString(), user_id: "demo" },
    { id: "2", tool_name: "background-changer", status: "completed", created_at: new Date(Date.now() - 300000).toISOString(), user_id: "demo" },
    { id: "3", tool_name: "outfit-generator", status: "completed", created_at: new Date(Date.now() - 600000).toISOString(), user_id: "demo" },
    { id: "4", tool_name: "fashion-photoshoot", status: "completed", created_at: new Date(Date.now() - 900000).toISOString(), user_id: "demo" },
    { id: "5", tool_name: "object-remover", status: "completed", created_at: new Date(Date.now() - 1200000).toISOString(), user_id: "demo" },
  ] as RecentGen[],
};

const AdminDashboard = () => {
  const { isOwner } = useAuth();
  const { isDemo } = useDemo();
  const [userCount, setUserCount] = useState(0);
  const [genCount, setGenCount] = useState(0);
  const [activeSubs, setActiveSubs] = useState(0);
  const [promoCount, setPromoCount] = useState(0);
  const [recentGens, setRecentGens] = useState<RecentGen[]>([]);
  const [todayGens, setTodayGens] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemo) {
      setUserCount(DEMO_STATS.userCount);
      setGenCount(DEMO_STATS.genCount);
      setActiveSubs(DEMO_STATS.activeSubs);
      setPromoCount(DEMO_STATS.promoCount);
      setTodayGens(DEMO_STATS.todayGens);
      setRecentGens(DEMO_STATS.recentGens);
      setLoading(false);
      return;
    }

    const fetchAll = async () => {
      setLoading(true);
      const [users, gens, subs, promos, recent] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("generations").select("id", { count: "exact", head: true }),
        supabase.from("user_subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
        supabase.from("promo_codes").select("id", { count: "exact", head: true }).eq("is_active", true),
        supabase.from("generations").select("id, tool_name, status, created_at, user_id").order("created_at", { ascending: false }).limit(10),
      ]);

      setUserCount(users.count || 0);
      setGenCount(gens.count || 0);
      setActiveSubs(subs.count || 0);
      setPromoCount(promos.count || 0);
      setRecentGens((recent.data as RecentGen[]) || []);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const { count: todayCount } = await supabase.from("generations")
        .select("id", { count: "exact", head: true })
        .gte("created_at", today.toISOString());
      setTodayGens(todayCount || 0);

      setLoading(false);
    };
    fetchAll();
  }, [isDemo]);

  const stats = [
    { label: "Total Users", value: userCount, icon: Users, color: "text-primary", bg: "bg-primary/10", link: "/admin/users" },
    { label: "Active Subscriptions", value: activeSubs, icon: CreditCard, color: "text-accent", bg: "bg-accent/10", link: isOwner ? "/admin/plans" : "/admin/analytics" },
    { label: "Total Generations", value: genCount, icon: Zap, color: "text-fashion-gold", bg: "bg-fashion-gold/15", link: "/admin/analytics" },
    { label: "Active Promo Codes", value: promoCount, icon: Ticket, color: "text-primary", bg: "bg-primary/10", link: "/admin/promo-codes" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Overview</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Platform overview and key metrics.{" "}
          <Badge variant="outline" className="ml-2">
            <Activity className="h-3 w-3 mr-1" />
            {todayGens} generations today
          </Badge>
        </p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link to={stat.link}>
              <Card className="border-border group hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 cursor-pointer">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.bg} transition-transform group-hover:scale-110`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-display uppercase tracking-wider text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold text-foreground font-serif">{stat.value}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground/0 group-hover:text-primary transition-all" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Link to="/admin/users">
          <Card className="border-border hover:border-primary/30 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-3">
              <Users className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">Manage Users</p>
                <p className="text-xs text-muted-foreground">Ban, promote, delete</p>
              </div>
              <ArrowUpRight className="h-4 w-4 ml-auto text-muted-foreground/0 group-hover:text-primary transition-all" />
            </CardContent>
          </Card>
        </Link>
        <Link to="/admin/promo-codes">
          <Card className="border-border hover:border-primary/30 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-3">
              <Ticket className="h-5 w-5 text-accent" />
              <div>
                <p className="text-sm font-medium text-foreground">Promo Codes</p>
                <p className="text-xs text-muted-foreground">Create credits & discounts</p>
              </div>
              <ArrowUpRight className="h-4 w-4 ml-auto text-muted-foreground/0 group-hover:text-primary transition-all" />
            </CardContent>
          </Card>
        </Link>
        <Link to="/admin/content">
          <Card className="border-border hover:border-primary/30 transition-all cursor-pointer group">
            <CardContent className="p-5 flex items-center gap-3">
              <Zap className="h-5 w-5 text-fashion-gold" />
              <div>
                <p className="text-sm font-medium text-foreground">Content Manager</p>
                <p className="text-xs text-muted-foreground">Styles, backgrounds, presets</p>
              </div>
              <ArrowUpRight className="h-4 w-4 ml-auto text-muted-foreground/0 group-hover:text-primary transition-all" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Recent Activity */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
            <Link to="/admin/analytics" className="text-xs text-primary hover:underline font-display">
              View All →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentGens.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No activity yet. Users will appear here as they generate images.</p>
          ) : (
            <div className="space-y-3">
              {recentGens.map((gen, i) => (
                <motion.div
                  key={gen.id}
                  className="flex items-center justify-between rounded-xl border border-border p-3 hover:bg-muted/30 transition-colors"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Zap className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground capitalize">{gen.tool_name.replace(/-/g, " ")}</p>
                      <p className="text-[11px] text-muted-foreground">{new Date(gen.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge variant={gen.status === "completed" ? "default" : gen.status === "failed" ? "destructive" : "secondary"} className="text-[10px]">
                    {gen.status}
                  </Badge>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
