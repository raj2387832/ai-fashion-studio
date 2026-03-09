import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useDemo } from "@/contexts/DemoContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const DEMO_PLANS = [
  { id: "p1", name: "Free", price: 0, generation_limit: 5, is_active: true, features: ["5 generations/month", "Basic styles", "Watermarked output"] },
  { id: "p2", name: "Basic", price: 9.99, generation_limit: 100, is_active: true, features: ["100 generations/month", "All styles", "No watermark", "Email support"] },
  { id: "p3", name: "Pro", price: 29.99, generation_limit: 500, is_active: true, features: ["500 generations/month", "All styles", "No watermark", "Priority support", "API access"] },
];

const PlanManagement = () => {
  const { isDemo } = useDemo();
  const [plans, setPlans] = useState<any[]>([]);
  const [editPlan, setEditPlan] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [limit, setLimit] = useState("");

  const fetchPlans = async () => {
    if (isDemo) { setPlans(DEMO_PLANS); return; }
    const { data } = await supabase.from("plans").select("*").order("price");
    if (data) setPlans(data);
  };

  useEffect(() => { fetchPlans(); }, [isDemo]);

  const openNew = () => { setEditPlan(null); setName(""); setPrice(""); setLimit(""); setDialogOpen(true); };
  const openEdit = (plan: any) => { setEditPlan(plan); setName(plan.name); setPrice(String(plan.price)); setLimit(String(plan.generation_limit)); setDialogOpen(true); };

  const handleSave = async () => {
    if (!name || !price || !limit) { toast.error("Fill all fields"); return; }
    if (editPlan) {
      const { error } = await supabase.from("plans").update({ name, price: Number(price), generation_limit: Number(limit), updated_at: new Date().toISOString() }).eq("id", editPlan.id);
      if (error) toast.error("Failed to update"); else toast.success("Plan updated");
    } else {
      const { error } = await supabase.from("plans").insert({ name, price: Number(price), generation_limit: Number(limit) });
      if (error) toast.error("Failed to create"); else toast.success("Plan created");
    }
    setDialogOpen(false);
    fetchPlans();
  };

  const toggleActive = async (plan: any) => {
    await supabase.from("plans").update({ is_active: !plan.is_active }).eq("id", plan.id);
    fetchPlans();
    toast.success(`${plan.name} ${plan.is_active ? "disabled" : "enabled"}`);
  };

  const deletePlan = async (plan: any) => {
    if (plan.name === "Free") { toast.error("Cannot delete Free plan"); return; }
    await supabase.from("plans").delete().eq("id", plan.id);
    fetchPlans();
    toast.success("Plan deleted");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Plan Management</h1>
          <p className="mt-1 text-muted-foreground">Create and manage subscription plans.</p>
        </div>
        <Button className="gap-2" onClick={openNew}><Plus className="h-4 w-4" /> New Plan</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="font-serif text-xl">{plan.name}</CardTitle>
              <Badge variant={plan.is_active ? "default" : "secondary"}>{plan.is_active ? "Active" : "Inactive"}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-3xl font-bold text-foreground">${plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <p className="text-sm text-muted-foreground">{plan.generation_limit} generations/month</p>
              </div>
              {plan.features && Array.isArray(plan.features) && (
                <ul className="space-y-1">
                  {plan.features.map((f: string, i: number) => (
                    <li key={i} className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <span className="h-1 w-1 rounded-full bg-primary" /> {f}
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => openEdit(plan)}>
                  <Edit className="h-3 w-3" /> Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => toggleActive(plan)}>
                  <Switch checked={plan.is_active} className="pointer-events-none" />
                </Button>
                {plan.name !== "Free" && (
                  <Button variant="outline" size="sm" className="text-destructive gap-1" onClick={() => deletePlan(plan)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-serif">{editPlan ? "Edit Plan" : "New Plan"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Plan Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Pro" /></div>
            <div className="space-y-2"><Label>Price ($/month)</Label><Input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="29" /></div>
            <div className="space-y-2"><Label>Generation Limit</Label><Input type="number" value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="500" /></div>
            <Button onClick={handleSave} className="w-full">{editPlan ? "Update Plan" : "Create Plan"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlanManagement;
