// Analytics dashboard
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

const Analytics = () => (
  <div className="space-y-6">
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">Analytics</h1>
        <p className="mt-1 text-muted-foreground">Detailed platform metrics and reports.</p>
      </div>
      <Button variant="outline" className="gap-2">
        <Download className="h-4 w-4" /> Export CSV
      </Button>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">User Growth</CardTitle></CardHeader>
        <CardContent>
          <div className="flex h-48 items-end gap-1">
            {[20, 35, 28, 45, 52, 40, 65, 58, 72, 80, 95, 110].map((val, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-sm bg-primary/70 hover:bg-primary transition-colors" style={{ height: `${val * 1.5}px` }} />
                <span className="text-[10px] text-muted-foreground">{["J","F","M","A","M","J","J","A","S","O","N","D"][i]}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Generation Stats</CardTitle></CardHeader>
        <CardContent>
          <div className="flex h-48 items-end gap-1">
            {[150, 220, 180, 310, 280, 350, 420].map((val, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-sm bg-accent/70 hover:bg-accent transition-colors" style={{ height: `${val / 3}px` }} />
                <span className="text-[10px] text-muted-foreground">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Revenue Breakdown</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { label: "Pro Plan", value: "$2,610", pct: 61 },
              { label: "Basic Plan", value: "$1,425", pct: 33 },
              { label: "One-time", value: "$245", pct: 6 },
            ].map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{item.label}</span>
                  <span className="font-medium text-foreground">{item.value}</span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-border">
        <CardHeader><CardTitle className="font-serif text-lg">Tool Usage</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { label: "Clothes Changer", count: 4521 },
              { label: "Outfit Generator", count: 3102 },
              { label: "Background Changer", count: 2890 },
              { label: "Fashion Photoshoot", count: 1756 },
            ].map((tool) => (
              <div key={tool.label} className="flex items-center justify-between rounded-lg border border-border p-3">
                <span className="text-sm text-foreground">{tool.label}</span>
                <span className="font-mono text-sm font-medium text-foreground">{tool.count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
);

export default Analytics;
