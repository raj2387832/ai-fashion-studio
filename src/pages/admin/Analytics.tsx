import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, Users, Zap, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ToolStat {
  tool_name: string;
  count: number;
}

interface RecentGen {
  id: string;
  tool_name: string;
  status: string;
  created_at: string;
  user_id: string;
  input_url: string | null;
  output_url: string | null;
}

const Analytics = () => {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalGenerations, setTotalGenerations] = useState(0);
  const [activeSubs, setActiveSubs] = useState(0);
  const [toolStats, setToolStats] = useState<ToolStat[]>([]);
  const [recentGens, setRecentGens] = useState<RecentGen[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);

      // Total users
      const { count: uc } = await supabase.from("profiles").select("id", { count: "exact", head: true });
      setTotalUsers(uc || 0);

      // Total generations
      const { count: gc } = await supabase.from("generations").select("id", { count: "exact", head: true });
      setTotalGenerations(gc || 0);

      // Active subscriptions
      const { count: sc } = await supabase.from("user_subscriptions").select("id", { count: "exact", head: true }).eq("status", "active");
      setActiveSubs(sc || 0);

      // Tool usage breakdown
      const { data: gens } = await supabase.from("generations").select("tool_name");
      if (gens) {
        const counts: Record<string, number> = {};
        gens.forEach((g: any) => { counts[g.tool_name] = (counts[g.tool_name] || 0) + 1; });
        const sorted = Object.entries(counts)
          .map(([tool_name, count]) => ({ tool_name, count }))
          .sort((a, b) => b.count - a.count);
        setToolStats(sorted);
      }

      // Recent generations
      const { data: recent } = await supabase
        .from("generations")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      setRecentGens((recent as RecentGen[]) || []);

      setLoading(false);
    };
    fetch();
  }, []);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("generations").delete().eq("id", id);
    if (!error) {
      setRecentGens((prev) => prev.filter((g) => g.id !== id));
      setTotalGenerations((prev) => prev - 1);
    }
  };

  const maxToolCount = toolStats.length > 0 ? toolStats[0].count : 1;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Analytics</h1>
          <p className="mt-1 text-muted-foreground">Real platform metrics from your database.</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Users", value: totalUsers, icon: Users },
          { label: "Total Generations", value: totalGenerations, icon: Zap },
          { label: "Active Subscriptions", value: activeSubs, icon: TrendingUp },
        ].map((s) => (
          <Card key={s.label} className="border-border">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <s.icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{s.label}</p>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tool Usage */}
      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Tool Usage</CardTitle></CardHeader>
        <CardContent>
          {toolStats.length === 0 ? (
            <p className="text-sm text-muted-foreground">No generations yet.</p>
          ) : (
            <div className="space-y-3">
              {toolStats.map((tool) => (
                <div key={tool.tool_name} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-foreground capitalize">{tool.tool_name.replace(/-/g, " ")}</span>
                    <span className="font-mono text-sm font-medium text-foreground">{tool.count}</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${(tool.count / maxToolCount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Generations with delete */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Recent Generations</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tool</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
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
                        <Badge variant={g.status === "completed" ? "default" : g.status === "failed" ? "destructive" : "secondary"}>
                          {g.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(g.created_at).toLocaleString()}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(g.id)}
                        >
                          Delete
                        </Button>
                      </td>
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
