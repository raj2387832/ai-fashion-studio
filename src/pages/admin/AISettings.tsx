import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const providers = [
  { id: "lovable", name: "Lovable AI", description: "Built-in AI gateway (Gemini / GPT)", enabled: true, hasKey: true },
  { id: "replicate", name: "Replicate", description: "VTON models like IDM-VTON", enabled: false, hasKey: false },
  { id: "stability", name: "Stability AI", description: "DreamStudio image generation", enabled: false, hasKey: false },
  { id: "huggingface", name: "Hugging Face", description: "Open-source model spaces", enabled: true, hasKey: false },
];

const AISettings = () => (
  <div className="space-y-6">
    <div>
      <h1 className="font-serif text-3xl font-bold text-foreground">AI Settings</h1>
      <p className="mt-1 text-muted-foreground">Configure AI providers and global API keys.</p>
    </div>

    <div className="space-y-4">
      {providers.map((p) => (
        <Card key={p.id} className="border-border">
          <CardContent className="flex items-center justify-between p-5">
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 font-bold text-primary text-sm">
                {p.name[0]}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{p.name}</p>
                  {p.hasKey && <Badge variant="outline" className="text-xs">Key Set</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{p.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Input placeholder="API Key" type="password" className="w-48" />
              <Switch defaultChecked={p.enabled} onCheckedChange={() => toast.success(`${p.name} toggled`)} />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>

    <Card className="border-border">
      <CardHeader>
        <CardTitle className="font-serif text-xl">Default Provider</CardTitle>
        <CardDescription>Select the default AI provider used when users don't have their own keys.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <Badge className="text-sm">Lovable AI (Active)</Badge>
          <Button variant="outline" size="sm">Change Default</Button>
        </div>
      </CardContent>
    </Card>
  </div>
);

export default AISettings;
