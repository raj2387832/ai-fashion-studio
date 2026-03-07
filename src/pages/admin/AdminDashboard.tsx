import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, Zap, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const AdminDashboard = () => {
  const [userCount, setUserCount] = useState(0);
  const [genCount, setGenCount] = useState(0);

  useEffect(() => {
    supabase.from("profiles").select("id", { count: "exact", head: true }).then(({ count }) => {
      setUserCount(count || 0);
    });
    supabase.from("generations").select("id", { count: "exact", head: true }).then(({ count }) => {
      setGenCount(count || 0);
    });
  }, []);

  const stats = [
    { label: "Total Users", value: String(userCount), icon: Users },
    { label: "Active Subscriptions", value: "—", icon: CreditCard },
    { label: "Total Generations", value: String(genCount), icon: Zap },
    { label: "Revenue (MTD)", value: "—", icon: TrendingUp },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Platform overview and key metrics.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border">
            <CardContent className="flex items-center gap-4 p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10">
                <stat.icon className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-xl">Recent Activity</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Activity feed will populate as users sign up and generate images.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminDashboard;
