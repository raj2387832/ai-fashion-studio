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
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface PromoCode {
  id: string;
  code: string;
  type: string;
  credits_amount: number | null;
  discount_percent: number | null;
  max_uses: number | null;
  current_uses: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

const PromoCodeManagement = () => {
  const { user } = useAuth();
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
    setLoading(true);
    const { data, error } = await supabase
      .from("promo_codes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Failed to load promo codes");
    else setCodes((data as any[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchCodes(); }, []);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "PROMO-";
    for (let i = 0; i < 6; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    setNewCode(result);
  };

  const handleCreate = async () => {
    if (!newCode.trim()) { toast.error("Code is required"); return; }

    const payload: any = {
      code: newCode.toUpperCase().trim(),
      type: newType,
      credits_amount: newType === "credits" ? creditsAmount : 0,
      discount_percent: newType === "discount" ? discountPercent : 0,
      max_uses: maxUses ? parseInt(maxUses) : null,
      expires_at: expiresAt || null,
      created_by: user?.id,
    };

    const { error } = await supabase.from("promo_codes").insert(payload);
    if (error) {
      toast.error(error.message.includes("duplicate") ? "Code already exists" : "Failed to create promo code");
    } else {
      toast.success("Promo code created!");
      setDialogOpen(false);
      setNewCode("");
      setCreditsAmount(10);
      setDiscountPercent(10);
      setMaxUses("");
      setExpiresAt("");
      fetchCodes();
    }
  };

  const toggleActive = async (id: string, currentActive: boolean) => {
    const { error } = await supabase.from("promo_codes").update({ is_active: !currentActive, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) toast.error("Failed to update");
    else { toast.success(!currentActive ? "Promo code activated" : "Promo code deactivated"); fetchCodes(); }
  };

  const deleteCode = async (id: string) => {
    const { error } = await supabase.from("promo_codes").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Promo code deleted"); fetchCodes(); }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard!");
  };

  const isExpired = (expiresAt: string | null) => {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  };

  const isMaxedOut = (pc: PromoCode) => {
    if (!pc.max_uses) return false;
    return pc.current_uses >= pc.max_uses;
  };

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
            <Ticket className="h-8 w-8 text-primary" />
            Promo Codes
          </h1>
          <p className="mt-1 text-muted-foreground">Create and manage promotional codes for free credits or discounts.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2"><Plus className="h-4 w-4" /> Create Code</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-serif">Create Promo Code</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Code</Label>
                <div className="flex gap-2">
                  <Input value={newCode} onChange={(e) => setNewCode(e.target.value.toUpperCase())} placeholder="e.g. SUMMER2026" />
                  <Button variant="outline" size="sm" onClick={generateRandomCode}>Random</Button>
                </div>
              </div>
              <div>
                <Label>Type</Label>
                <Select value={newType} onValueChange={(v) => setNewType(v as "credits" | "discount")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="credits">Free Credits (Extra Generations)</SelectItem>
                    <SelectItem value="discount">Percentage Discount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newType === "credits" ? (
                <div>
                  <Label>Credits Amount (Extra generations)</Label>
                  <Input type="number" min={1} value={creditsAmount} onChange={(e) => setCreditsAmount(parseInt(e.target.value) || 0)} />
                  <p className="text-[11px] text-muted-foreground mt-1">User will receive this many additional generation credits.</p>
                </div>
              ) : (
                <div>
                  <Label>Discount Percentage</Label>
                  <Input type="number" min={1} max={100} value={discountPercent} onChange={(e) => setDiscountPercent(parseInt(e.target.value) || 0)} />
                  <p className="text-[11px] text-muted-foreground mt-1">Percentage off the subscription price.</p>
                </div>
              )}
              <div>
                <Label>Max Uses (leave empty for unlimited)</Label>
                <Input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Unlimited" />
              </div>
              <div>
                <Label className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5" />
                  Expiration Date (optional)
                </Label>
                <Input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
                <p className="text-[11px] text-muted-foreground mt-1">Code will automatically stop working after this date.</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create Code</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </motion.div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-border">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Ticket className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-display uppercase tracking-wider">Total Codes</p>
              <p className="text-2xl font-bold font-serif text-foreground">{codes.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-green-500/10 flex items-center justify-center">
              <Ticket className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-display uppercase tracking-wider">Active Codes</p>
              <p className="text-2xl font-bold font-serif text-foreground">{activeCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="h-10 w-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Copy className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-display uppercase tracking-wider">Total Redemptions</p>
              <p className="text-2xl font-bold font-serif text-foreground">{totalRedemptions}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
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
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    <Ticket className="mx-auto h-8 w-8 mb-2 text-muted-foreground/50" />
                    <p className="font-medium">No promo codes yet</p>
                    <p className="text-xs mt-1">Create your first promo code to start offering deals.</p>
                  </td></tr>
                ) : (
                  codes.map((pc) => {
                    const status = getStatus(pc);
                    return (
                      <tr key={pc.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-foreground font-medium">{pc.code}</code>
                            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyCode(pc.code)}>
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary">{pc.type === "credits" ? "Credits" : "Discount"}</Badge>
                        </td>
                        <td className="px-4 py-3 text-foreground font-medium">
                          {pc.type === "credits" ? `+${pc.credits_amount || 0} credits` : `${pc.discount_percent || 0}% off`}
                        </td>
                        <td className="px-4 py-3 text-foreground">
                          {pc.current_uses}{pc.max_uses ? ` / ${pc.max_uses}` : " / ∞"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Badge variant={status.variant}>{status.label}</Badge>
                            {isExpired(pc.expires_at) && <AlertTriangle className="h-3.5 w-3.5 text-destructive" />}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {pc.expires_at ? (
                            <div>
                              <p className="text-xs">{new Date(pc.expires_at).toLocaleDateString()}</p>
                              <p className="text-[10px] text-muted-foreground/70">{new Date(pc.expires_at).toLocaleTimeString()}</p>
                            </div>
                          ) : (
                            <span className="text-xs">Never</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <Switch checked={pc.is_active} onCheckedChange={() => toggleActive(pc.id, pc.is_active)} />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Promo Code</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Delete promo code "{pc.code}"? This cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => deleteCode(pc.id)}>Delete</AlertDialogAction>
                                </AlertDialogFooter>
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
