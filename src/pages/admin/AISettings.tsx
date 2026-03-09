import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, CheckCircle2, Info, Zap, Shield } from "lucide-react";
import { motion } from "framer-motion";

const toolProviders = [
  { tool: "Clothes Changer", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Outfit Generator", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Background Changer", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Fashion Photoshoot", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Image Generator", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Object Remover", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Style Preview Generator", model: "Gemini 3 Pro Image", status: "Active" },
  { tool: "Watermark Applicator", model: "Gemini 3 Pro Image", status: "Active" },
];

const AISettings = () => {
  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="editorial-label">Configuration</span>
        <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          AI Provider Settings
        </h1>
        <p className="mt-1 text-muted-foreground">All AI tools are powered by the built-in Lovable AI integration — no API keys needed.</p>
      </motion.div>

      {/* Built-in AI Status */}
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <p className="text-lg font-serif font-bold text-foreground">Built-in AI — Active</p>
                <Badge className="bg-green-500/10 text-green-600 border-green-500/20">
                  <CheckCircle2 className="h-3 w-3 mr-1" /> Connected
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                All AI-powered tools use the pre-configured Lovable AI Gateway. No external API keys are required. 
                This integration provides access to Google's Gemini 3 Pro Image model for high-quality image generation and editing.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant="outline" className="text-xs">
                  <Zap className="h-3 w-3 mr-1" /> Auto-scaling
                </Badge>
                <Badge variant="outline" className="text-xs">
                  <Shield className="h-3 w-3 mr-1" /> Rate-limited
                </Badge>
                <Badge variant="outline" className="text-xs">
                  No API Key Needed
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tool → Model Mapping */}
      <Card className="border-border">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle className="font-serif text-lg">Tool → AI Model Mapping</CardTitle>
          </div>
          <CardDescription>Each tool uses the built-in AI gateway automatically.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2.5 pr-4 font-medium text-muted-foreground">Tool</th>
                  <th className="text-left py-2.5 pr-4 font-medium text-muted-foreground">AI Model</th>
                  <th className="text-left py-2.5 font-medium text-muted-foreground">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {toolProviders.map((tp) => (
                  <tr key={tp.tool} className="hover:bg-muted/30 transition-colors">
                    <td className="py-3 pr-4 font-medium text-foreground">{tp.tool}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="outline">{tp.model}</Badge>
                    </td>
                    <td className="py-3">
                      <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-[10px]">
                        <CheckCircle2 className="h-2.5 w-2.5 mr-1" /> {tp.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Rate Limits Info */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Rate Limits & Usage</CardTitle>
          <CardDescription>AI requests are rate-limited per workspace.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-primary" />
            <span className="text-foreground">429 Too Many Requests — User is sending too many requests. App shows retry message.</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-destructive" />
            <span className="text-foreground">402 Payment Required — AI credits depleted. App shows credits message.</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <div className="h-2 w-2 rounded-full bg-green-500" />
            <span className="text-foreground">200 OK — Normal operation. Images generated successfully.</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AISettings;
