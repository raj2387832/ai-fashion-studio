import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, CreditCard, Zap, TrendingUp } from "lucide-react";

const stats = [
  { label: "Total Users", value: "1,247", change: "+12%", icon: Users },
  { label: "Active Subscriptions", value: "342", change: "+8%", icon: CreditCard },
  { label: "Generations Today", value: "1,893", change: "+24%", icon: Zap },
  { label: "Revenue (MTD)", value: "$4,280", change: "+15%", icon: TrendingUp },
];

const AdminDashboard = () => (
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
              <div className="flex items-baseline gap-2">
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <span className="text-xs font-medium text-primary">{stat.change}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>

    {/* Chart placeholder */}
    <Card className="border-border">
      <CardHeader><CardTitle className="font-serif text-xl">Revenue & Users Over Time</CardTitle></CardHeader>
      <CardContent>
        <div className="flex h-64 items-end gap-2">
          {[40, 55, 38, 72, 60, 85, 50, 90, 65, 78, 95, 88].map((val, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t-md bg-accent/60 transition-all hover:bg-accent" style={{ height: `${val * 2.2}px` }} />
              <span className="text-xs text-muted-foreground">{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i]}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* Recent activity */}
    <Card className="border-border">
      <CardHeader><CardTitle className="font-serif text-xl">Recent Activity</CardTitle></CardHeader>
      <CardContent>
        <div className="space-y-3">
          {[
            { text: "New user signed up: sarah@example.com", time: "2 min ago" },
            { text: "Pro subscription activated: mike@fashion.co", time: "15 min ago" },
            { text: "1000th generation milestone reached!", time: "1 hour ago" },
            { text: "New admin created: admin2@studio.com", time: "3 hours ago" },
          ].map((item, i) => (
            <div key={i} className="flex items-center justify-between rounded-lg border border-border p-3">
              <p className="text-sm text-foreground">{item.text}</p>
              <span className="text-xs text-muted-foreground whitespace-nowrap ml-4">{item.time}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default AdminDashboard;
