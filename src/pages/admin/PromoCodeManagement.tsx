import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Plus, Trash2, Copy, Ticket } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface PromoCode {
  id: string;
  code: string;
  type: string;
  credits_amount: number;
  discount_percent: number;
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

  // New code form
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
    if (error) {
      toast.error("Failed to load promo codes");
    } else {
      setCodes((data as any[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchCodes(); }, []);

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 8; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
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
      toast.success("Promo code created");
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
    const { error } = await supabase.from("promo_codes").update({ is_active: !currentActive }).eq("id", id);
    if (error) toast.error("Failed to update");
    else fetchCodes();
  };

  const deleteCode = async (id: string) => {
    const { error } = await supabase.from("promo_codes").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Promo code deleted"); fetchCodes(); }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Promo Codes</h1>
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
                    <SelectItem value="credits">Free Credits</SelectItem>
                    <SelectItem value="discount">Percentage Discount</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {newType === "credits" ? (
                <div>
                  <Label>Credits Amount</Label>
                  <Input type="number" min={1} value={creditsAmount} onChange={(e) => setCreditsAmount(parseInt(e.target.value) || 0)} />
                </div>
              ) : (
                <div>
                  <Label>Discount Percentage</Label>
                  <Input type="number" min={1} max={100} value={discountPercent} onChange={(e) => setDiscountPercent(parseInt(e.target.value) || 0)} />
                </div>
              )}
              <div>
                <Label>Max Uses (leave empty for unlimited)</Label>
                <Input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Unlimited" />
              </div>
              <div>
                <Label>Expires At (optional)</Label>
                <Input type="datetime-local" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleCreate}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                    <Ticket className="mx-auto h-8 w-8 mb-2 text-muted-foreground/50" />
                    No promo codes yet
                  </td></tr>
                ) : (
                  codes.map((pc) => (
                    <tr key={pc.id} className="border-b border-border hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs text-foreground">{pc.code}</code>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyCode(pc.code)}>
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary">{pc.type === "credits" ? "Credits" : "Discount"}</Badge>
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {pc.type === "credits" ? `${pc.credits_amount} credits` : `${pc.discount_percent}% off`}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {pc.current_uses}{pc.max_uses ? ` / ${pc.max_uses}` : " / ∞"}
                      </td>
                      <td className="px-4 py-3">
                        <Switch checked={pc.is_active} onCheckedChange={() => toggleActive(pc.id, pc.is_active)} />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {pc.expires_at ? new Date(pc.expires_at).toLocaleDateString() : "Never"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteCode(pc.id)}>
                          <Trash2 className="h-4 w-4" />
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

export default PromoCodeManagement;
