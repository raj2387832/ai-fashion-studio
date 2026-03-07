import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

const mockPlans = [
  { id: 1, name: "Free", price: 0, limit: 5, active: true },
  { id: 2, name: "Basic", price: 9, limit: 50, active: true },
  { id: 3, name: "Pro", price: 29, limit: 500, active: true },
];

const PlanManagement = () => {
  const [plans] = useState(mockPlans);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold text-foreground">Plan Management</h1>
          <p className="mt-1 text-muted-foreground">Create and manage subscription plans.</p>
        </div>
        <Button className="gap-2" onClick={() => toast.info("Plan editor coming with Stripe integration")}>
          <Plus className="h-4 w-4" /> New Plan
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="font-serif text-xl">{plan.name}</CardTitle>
              <Badge variant={plan.active ? "default" : "secondary"}>{plan.active ? "Active" : "Inactive"}</Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-3xl font-bold text-foreground">${plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <p className="text-sm text-muted-foreground">{plan.limit} generations/month</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1">
                  <Edit className="h-3 w-3" /> Edit
                </Button>
                {plan.name !== "Free" && (
                  <Button variant="outline" size="sm" className="text-destructive gap-1">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default PlanManagement;
