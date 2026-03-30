import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Zap, TrendingUp, Trash2, BarChart3 } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { adminFetch } from "@/lib/admin-fetch";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

interface ToolStat { tool_name: string; count: number; }
interface RecentGen { id: string; tool_name: string; status: string; created_at: string; }
interface DailyCount { date: string; count: number; }

const COLORS = [
  "hsl(24, 80%, 50%)", "hsl(340, 65%, 55%)", "hsl(42, 80%, 55%)",
  "hsl(200, 60%, 50%)", "hsl(150, 50%, 45%)", "hsl(270, 50%, 55%)",
];

function generateDemoData() {
  const now = new Date();
  const dailyCounts: DailyCount[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    dailyCounts.push({
      date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      count: Math.floor(Math.random() * 180) + 40,
    });
  }
  const toolStats: ToolStat[] = [
    { tool_name: "clothes-changer", count: 1245 },
    { tool_name: "background-changer", count: 892 },
    { tool_name: "outfit-generator", count: 734 },
    { tool_name: "fashion-photoshoot", count: 521 },
    { tool_name: "image-generator", count: 312 },
    { tool_name: "object-remover", count: 138 },
  ];
  const recentGens: RecentGen[] = [
    { id: "d1", tool_name: "clothes-changer", status: "completed", created_at: new Date(Date.now() - 60000).toISOString() },
    { id: "d2", tool_name: "background-changer", status: "completed", created_at: new Date(Date.now() - 180000).toISOString() },
    { id: "d3", tool_name: "outfit-generator", status: "completed", created_at: new Date(Date.now() - 300000).toISOString() },
    { id: "d4", tool_name: "fashion-photoshoot", status: "failed", created_at: new Date(Date.now() - 420000).toISOString() },
    { id: "d5", tool_name: "image-generator", status: "completed", created_at: new Date(Date.now() - 600000).toISOString() },
    { id: "d6", tool_name: "clothes-changer", status: "completed", created_at: new Date(Date.now() - 900000).toISOString() },
    { id: "d7", tool_name: "object-remover", status: "completed", created_at: new Date(Date.now() - 1200000).toISOString() },
    { id: "d8", tool_name: "background-changer", status: "completed", created_at: new Date(Date.now() - 1500000).toISOString() },
  ];
  return { dailyCounts, toolStats, recentGens, totalGenerations: 3842 };
}

const Analytics = () => {
  const { isDemo } = useDemo();
  const [totalGenerations, setTotalGenerations] = useState(0);
  const [toolStats, setToolStats] = useState<ToolStat[]>([]);
  const [recentGens, setRecentGens] = useState<RecentGen[]>([]);
  const [dailyCounts, setDailyCounts] = useState<DailyCount[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (isDemo) {
      const demo = generateDemoData();
      setTotalGenerations(demo.totalGenerations);
      setToolStats(demo.toolStats);
      setRecentGens(demo.recentGens);
      setDailyCounts(demo.dailyCounts);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await adminFetch("/api/admin/analytics");
      if (!res.ok) throw new Error("Failed to fetch analytics");
      const data = await res.json();
      setTotalGenerations(data.totalGenerations ?? 0);
      setToolStats(data.toolStats ?? []);
      setRecentGens(data.recentGens ?? []);
      setDailyCounts(
        (data.dailyCounts ?? []).map((d: { date: string; count: number }) => ({
          date: new Date(d.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          count: d.count,
        }))
      );
    } catch {
      setTotalGenerations(0);
      setToolStats([]);
      setRecentGens([]);
      setDailyCounts([]);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [isDemo]);

  const handleDelete = async (id: string) => {
    try {
      const res = await adminFetch(`/api/admin/generations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed");
      setRecentGens((prev) => prev.filter((g) => g.id !== id));
      setTotalGenerations((prev) => prev - 1);
      toast.success("Generation deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const handleBulkDelete = async () => {
    const ids = recentGens.map(g => g.id);
    try {
      const res = await adminFetch("/api/admin/generations/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) throw new Error("Failed");
      toast.success(`Deleted ${ids.length} generations`);
      fetchData();
    } catch {
      toast.error("Failed to delete");
    }
  };

  const pieData = toolStats.map(t => ({ name: t.tool_name.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase()), value: t.count }));

  if (loading) {
    return <div className="flex items-center justify-center py-20"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Insights</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
          <BarChart3 className="h-8 w-8 text-primary" /> Analytics
        </h1>
        <p className="mt-1 text-muted-foreground">{isDemo ? "Sample platform metrics for preview." : "Real platform metrics from your database."}</p>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Generations", value: totalGenerations, icon: Zap, color: "text-fashion-gold", bg: "bg-fashion-gold/15" },
          { label: "Tools Available", value: toolStats.length || 6, icon: TrendingUp, color: "text-accent", bg: "bg-accent/10" },
          { label: "Top Tool", value: toolStats[0]?.tool_name?.replace(/-/g, " ") || "—", icon: Users, color: "text-primary", bg: "bg-primary/10", isText: true },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <Card className="border-border">
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${s.bg}`}>
                  <s.icon className={`h-5 w-5 ${s.color}`} />
                </div>
                <div>
                  <p className="text-xs font-display uppercase tracking-wider text-muted-foreground">{s.label}</p>
                  {"isText" in s ? (
                    <p className="text-lg font-bold text-foreground font-serif capitalize">{s.value}</p>
                  ) : (
                    <p className="text-2xl font-bold text-foreground font-serif">{(s.value as number).toLocaleString()}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border">
          <CardHeader><CardTitle className="font-serif text-lg">Generations (Last 14 Days)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dailyCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} allowDecimals={false} />
                <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "8px", fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardHeader><CardTitle className="font-serif text-lg">Tool Usage Breakdown</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} labelLine={false} fontSize={10}>
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Legend iconSize={10} wrapperStyle={{ fontSize: 11 }} />
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Tool Usage</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {toolStats.map((tool) => {
              const maxCount = toolStats[0]?.count || 1;
              return (
                <div key={tool.tool_name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground capitalize">{tool.tool_name.replace(/-/g, " ")}</span>
                    <span className="font-mono text-sm font-medium text-foreground">{tool.count.toLocaleString()}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(tool.count / maxCount) * 100}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-serif text-lg">Recent Generations</CardTitle>
            {!isDemo && recentGens.length > 0 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" size="sm" className="text-destructive gap-1"><Trash2 className="h-3 w-3" /> Delete All Shown</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete All Shown Generations</AlertDialogTitle>
                    <AlertDialogDescription>This will permanently delete {recentGens.length} generations.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleBulkDelete}>Delete All</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tool</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                  {!isDemo && <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {recentGens.length === 0 ? (
                  <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No generations found</td></tr>
                ) : (
                  recentGens.map((g) => (
                    <tr key={g.id} className="border-b border-border hover:bg-muted/30">
                      <td className="px-4 py-3 text-foreground capitalize">{g.tool_name.replace(/-/g, " ")}</td>
                      <td className="px-4 py-3">
                        <Badge variant={g.status === "completed" ? "default" : g.status === "failed" ? "destructive" : "secondary"}>{g.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(g.created_at).toLocaleString()}</td>
                      {!isDemo && (
                        <td className="px-4 py-3 text-right">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive gap-1"><Trash2 className="h-3 w-3" /> Delete</Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Generation</AlertDialogTitle>
                                <AlertDialogDescription>This will permanently delete this generation record.</AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(g.id)}>Delete</AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Analytics;
