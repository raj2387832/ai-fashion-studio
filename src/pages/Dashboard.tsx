import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shirt, Palette, Image, Camera, TrendingUp, Zap, Download } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";

const tools = [
  { label: "Clothes Changer", href: "/tools/clothes-changer", icon: Shirt, color: "text-primary" },
  { label: "Outfit Generator", href: "/tools/outfit-generator", icon: Palette, color: "text-accent" },
  { label: "Background Changer", href: "/tools/background-changer", icon: Image, color: "text-primary" },
  { label: "Fashion Photoshoot", href: "/tools/fashion-photoshoot", icon: Camera, color: "text-accent" },
];

const stats = [
  { label: "Generations Used", value: "3 / 5", icon: Zap },
  { label: "Images Created", value: "12", icon: TrendingUp },
  { label: "Downloads", value: "8", icon: Download },
];

// Mock generation history
const history = [
  { id: 1, tool: "Clothes Changer", date: "2 hours ago", status: "completed" },
  { id: 2, tool: "Outfit Generator", date: "Yesterday", status: "completed" },
  { id: 3, tool: "Background Changer", date: "3 days ago", status: "completed" },
];

const Dashboard = () => (
  <div className="space-y-8">
    <div>
      <h1 className="font-serif text-3xl font-bold text-foreground">Dashboard</h1>
      <p className="mt-1 text-muted-foreground">Welcome back! Here's your overview.</p>
    </div>

    {/* Stats */}
    <div className="grid gap-4 sm:grid-cols-3">
      {stats.map((stat) => (
        <Card key={stat.label} className="border-border">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <stat.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>

    {/* Usage Chart Placeholder */}
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="font-serif text-xl">Usage This Month</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex h-48 items-end gap-2">
          {[2, 5, 3, 7, 4, 6, 1].map((val, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div
                className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                style={{ height: `${val * 20}px` }}
              />
              <span className="text-xs text-muted-foreground">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* Quick Tools */}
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

    {/* Recent Generations */}
    <Card className="border-border">
      <CardHeader>
        <CardTitle className="font-serif text-xl">Recent Generations</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border border-border p-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-muted" />
                <div>
                  <p className="text-sm font-medium text-foreground">{item.tool}</p>
                  <p className="text-xs text-muted-foreground">{item.date}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => toast.info("No image to download yet — generate one first!")}>
                <Download className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  </div>
);

export default Dashboard;
