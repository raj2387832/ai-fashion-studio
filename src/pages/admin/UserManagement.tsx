import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Ban, Trash2, MoreHorizontal } from "lucide-react";
import { toast } from "sonner";

const mockUsers = [
  { id: 1, name: "Sarah Kim", email: "sarah@example.com", plan: "Pro", gens: 142, status: "active", joined: "2024-01-15" },
  { id: 2, name: "Michael Torres", email: "mike@fashion.co", plan: "Basic", gens: 38, status: "active", joined: "2024-02-20" },
  { id: 3, name: "Priya Rajput", email: "priya@design.in", plan: "Free", gens: 5, status: "active", joined: "2024-03-10" },
  { id: 4, name: "James Wilson", email: "james@photo.com", plan: "Pro", gens: 210, status: "suspended", joined: "2024-01-05" },
  { id: 5, name: "Emily Chen", email: "emily@studio.net", plan: "Basic", gens: 22, status: "active", joined: "2024-04-01" },
];

const UserManagement = () => {
  const [search, setSearch] = useState("");
  const filtered = mockUsers.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">User Management</h1>
        <p className="mt-1 text-muted-foreground">View and manage all registered users.</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Badge variant="outline" className="text-muted-foreground">{filtered.length} users</Badge>
      </div>

      <Card className="border-border">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">User</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Plan</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Generations</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Joined</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-border hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.plan === "Pro" ? "default" : "secondary"}>{user.plan}</Badge>
                    </td>
                    <td className="px-4 py-3 text-foreground">{user.gens}</td>
                    <td className="px-4 py-3">
                      <Badge variant={user.status === "active" ? "outline" : "destructive"}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{user.joined}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => toast.info(`Toggling suspend for ${user.name}`)}>
                          <Ban className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => toast.error(`Delete ${user.name}?`)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserManagement;
