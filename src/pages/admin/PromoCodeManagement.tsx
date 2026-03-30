import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Copy, Ticket, AlertTriangle, Clock } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useDemo } from "@/contexts/DemoContext";
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PromoCode {
  id: string; code: string; type: string; credits_amount: number | null;
  discount_percent: number | null; max_uses: number | null; current_uses: number;
  is_active: boolean; expires_at: string | null; created_at: string;
}

const DEMO_PROMOS: PromoCode[] = [
  { id: "dp1", code: "WELCOME50", type: "credits", credits_amount: 50, discount_percent: null, max_uses: 500, current_uses: 312, is_active: true, expires_at: null, created_at: "2025-01-10T00:00:00Z" },
  { id: "dp2", code: "SUMMER25", type: "discount", credits_amount: null, discount_percent: 25, max_uses: 200, current_uses: 87, is_active: true, expires_at: "2026-09-01T00:00:00Z", created_at: "2025-06-01T00:00:00Z" },
  { id: "dp3", code: "FASHION10", type: "credits", credits_amount: 10, discount_percent: null, max_uses: null, current_uses: 1024, is_active: true, expires_at: null, created_at: "2025-03-15T00:00:00Z" },
  { id: "dp4", code: "LAUNCH20", type: "discount", credits_amount: null, discount_percent: 20, max_uses: 100, current_uses: 100, is_active: false, expires_at: "2025-06-01T00:00:00Z", created_at: "2025-01-01T00:00:00Z" },
  { id: "dp5", code: "VIP100", type: "credits", credits_amount: 100, discount_percent: null, max_uses: 50, current_uses: 12, is_active: true, expires_at: "2026-12-31T00:00:00Z", created_at: "2025-09-20T00:00:00Z" },
];

const PromoCodeManagement = () => {
  const { user, isBuiltInAdmin } = useAuth();
  const { isDemo } = useDemo();
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newType, setNewType] = useState<"credits" | "discount">("credits");
  const [creditsAmount, setCreditsAmount] = useState(10);
  const [discountPercent, setDiscountPercent] = useState(10);
  const [maxUses, setMaxUses] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState("");

  const fetchCodes = async () => {
    if (isDemo || isBuiltInAdmin) { setCodes(DEMO_PROMOS); setLoading(false); return; }
    setLoading(true);
    const { data, error } = await supabase.from("promo_codes").select("*").order("created_at", { ascending: false });
    if (error) toast.error("Failed to load promo codes");
    else setCodes((data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchCodes(); }, [isDemo]);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "PROMO-";
    for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setNewCode(result);
  };

  const handleCreate = async () => {
    if (!newCode.trim()) { toast.error("Code is required"); return; }
    if (isBuiltInAdmin) {
      const newPromo: PromoCode = {
        id: `dp-${Date.now()}`, code: newCode.toUpperCase().trim(), type: newType,
        credits_amount: newType === "credits" ? creditsAmount : null,
        discount_percent: newType === "discount" ? discountPercent : null,
        max_uses: maxUses ? parseInt(maxUses) : null, current_uses: 0,
        is_active: true, expires_at: expiresAt || null, created_at: new Date().toISOString(),
      };
      setCodes(prev => [newPromo, ...prev]);
      toast.success("Promo code created! (preview only)");
      setDialogOpen(false); setNewCode("");
      return;
    }
    const payload: any = {
      code: newCode.toUpperCase().trim(), type: newType,
      credits_amount: newType === "credits" ? creditsAmount : 0,
      discount_percent: newType === "discount" ? discountPercent : 0,
      max_uses: maxUses ? parseInt(maxUses) : null,
      expires_at: expiresAt || null, created_by: user?.id,
    };
    const { error } = await supabase.from("promo_codes").insert(payload);
    if (error) toast.error(error.message.includes("duplicate") ? "Code already exists" : "Failed to create");
    else { toast.success("Promo code created!"); setDialogOpen(false); setNewCode(""); fetchCodes(); }
  };

  const toggleActive = async (id: string, currentActive: boolean) => {
    if (isBuiltInAdmin) {
      setCodes(prev => prev.map(c => c.id === id ? { ...c, is_active: !currentActive } : c));
      toast.success(!currentActive ? "Activated (preview only)" : "Deactivated (preview only)");
      return;
    }
    const { error } = await supabase.from("promo_codes").update({ is_active: !currentActive, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) toast.error("Failed to update");
    else { toast.success(!currentActive ? "Activated" : "Deactivated"); fetchCodes(); }
  };

  const deleteCode = async (id: string) => {
    if (isBuiltInAdmin) {
      setCodes(prev => prev.filter(c => c.id !== id));
      toast.success("Deleted (preview only)");
      return;
    }
    const { error } = await supabase.from("promo_codes").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Deleted"); fetchCodes(); }
  };

  const copyCode = (code: string) => { navigator.clipboard.writeText(code); toast.success("Copied!"); };
  const isExpired = (ea: string | null) => ea ? new Date(ea) < new Date() : false;
  const isMaxedOut = (pc: PromoCode) => pc.max_uses ? pc.current_uses >= pc.max_uses : false;
  const getStatus = (pc: PromoCode) => {
    if (!pc.is_active) return { label: "Disabled", variant: "secondary" as const };
    if (isExpired(pc.expires_at)) return { label: "Expired", variant: "destructive" as const };
    if (isMaxedOut(pc)) return { label: "Maxed Out", variant: "destructive" as const };
    return { label: "Active", variant: "default" as const };
  };

  const activeCount = codes.filter(c => c.is_active && !isExpired(c.expires_at) && !isMaxedOut(c)).length;
  const totalRedemptions = codes.reduce((sum, c) => sum + c.current_uses, 0);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <span className="editorial-label">Marketing</span>
          <h1 className="font-serif text-3xl font-bold text-foreground mt-2 flex items-center gap-2">
            <Ticket className="h-8 w-8 text-primary" /> Promo Codes
          </h1>
          <p className="mt-1 text-muted-foreground">Create and manage promotional codes.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild><Button className="gap-2"><Plus className="h-4 w-4" /> Create Code</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle className="font-serif">Create Promo Code</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Code</Label><div className="flex gap-2"><Input value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} placeholder="e.g. SUMMER2026" /><Button variant="outline" size="sm" onClick={generateRandomCode}>Random</Button></div></div>
              <div><Label>Type</Label><Select value={newType} onValueChange={(v) => setNewType(v as "credits" | "discount")}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="credits">Free Credits</SelectItem><SelectItem value="discount">Percentage Discount</SelectItem></SelectContent></Select></div>
              {newType === "credits" ? (
                <div><Label>Credits Amount</Label><Input type="number" min={1} value={creditsAmount} onChange={(e) => setCreditsAmount(parseInt(e.target.value) || 0)} /></div>
              ) : (
                <div><Label>Discount %</Label><Input type="number" min={1} max={100} value={discountPercent} onChange={(e) => setDiscountPercent(parseInt(e.target.value) || 0)} /></div>
              )}
              <div><Label>Max Uses (empty = unlimited)</Label><Input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Unlimited" /></div>
              <div><Label className="flex items-center gap-2"><Clock className="h-3.5 w-3.5" />Expiration (optional)</Label><Input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleCreate}>Create</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Total Codes", value: codes.length, color: "text-primary", bg: "bg-primary/10" },
          { label: "Active Codes", value: activeCount, color: "text-green-600", bg: "bg-green-500/10" },
          { label: "Total Redemptions", value: totalRedemptions, color: "text-accent", bg: "bg-accent/10" },
        ].map(s => (
          <Card key={s.label} className="border-border">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`h-10 w-10 rounded-xl ${s.bg} flex items-center justify-center`}><Ticket className={`h-5 w-5 ${s.color}`} /></div>
              <div>
                <p className="text-xs text-muted-foreground font-display uppercase tracking-wider">{s.label}</p>
                <p className="text-2xl font-bold font-serif text-foreground">{s.value.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Code</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Value</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Uses</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Expires</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : codes.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground"><Ticket className="mx-auto h-8 w-8 mb-2 text-muted-foreground/50" /><p className="font-medium">No promo codes yet</p></td></tr>
                ) : (
                  codes.map((pc) => {
                    const status = getStatus(pc);
                    return (
                      <tr key={pc.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3"><div className="flex items-center gap-2"><code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-foreground font-medium">{pc.code}</code><Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyCode(pc.code)}><Copy className="h-3 w-3" /></Button></div></td>
                        <td className="px-4 py-3"><Badge variant="secondary">{pc.type === "credits" ? "Credits" : "Discount"}</Badge></td>
                        <td className="px-4 py-3 text-foreground font-medium">{pc.type === "credits" ? `+${pc.credits_amount || 0} credits` : `${pc.discount_percent || 0}% off`}</td>
                        <td className="px-4 py-3 text-foreground">{pc.current_uses}{pc.max_uses ? ` / ${pc.max_uses}` : " / ∞"}</td>
                        <td className="px-4 py-3"><div className="flex items-center gap-2"><Badge variant={status.variant}>{status.label}</Badge>{isExpired(pc.expires_at) && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}</div></td>
                        <td className="px-4 py-3 text-muted-foreground">{pc.expires_at ? <span className="text-xs">{new Date(pc.expires_at).toLocaleDateString()}</span> : <span className="text-xs">Never</span>}</td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <Switch checked={pc.is_active} onCheckedChange={() => toggleActive(pc.id, pc.is_active)} />
                            <AlertDialog>
                              <AlertDialogTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-destructive"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Delete Promo Code</AlertDialogTitle><AlertDialogDescription>Delete "{pc.code}"?</AlertDialogDescription></AlertDialogHeader>
                                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteCode(pc.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PromoCodeManagement;
