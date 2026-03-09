import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Ban, Trash2, ShieldCheck, ShieldOff, Unlock, Crown } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ManagedUser {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
  banned: boolean;
  role: string;
}

const UserManagement = () => {
  const { user: currentUser, isOwner } = useAuth();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-manage-user", {
        body: { action: "list" },
      });
      if (error) {
        toast.error("Failed to load users");
      } else {
        const parsed = typeof data === "string" ? JSON.parse(data) : data;
        setUsers(parsed?.users || []);
      }
    } catch {
      toast.error("Failed to load users");
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAction = async (action: string, targetId: string, label: string) => {
    if (targetId === currentUser?.id) {
      toast.error("You cannot perform this action on yourself.");
      return;
    }
    const { error } = await supabase.functions.invoke("admin-manage-user", {
      body: { action, target_user_id: targetId },
    });
    if (error) {
      toast.error(`Failed to ${label}`);
    } else {
      toast.success(`${label} successful`);
      fetchUsers();
    }
  };

  const filtered = users.filter((u) =>
    (u.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const getRoleBadge = (role: string) => {
    if (role === "owner") return <Badge className="bg-accent text-accent-foreground"><Crown className="mr-1 h-3 w-3" />Owner</Badge>;
    if (role === "admin") return <Badge variant="default">Admin</Badge>;
    return <Badge variant="secondary">User</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-foreground">User Management</h1>
        <p className="mt-1 text-muted-foreground">View and manage all registered users.</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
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
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Role</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Joined</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No users found</td></tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="border-b border-border hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{u.full_name || "No name"}</p>
                        <p className="text-xs text-muted-foreground">{u.email}</p>
                      </td>
                      <td className="px-4 py-3">{getRoleBadge(u.role)}</td>
                      <td className="px-4 py-3">
                        {u.banned ? (
                          <Badge variant="destructive">Suspended</Badge>
                        ) : (
                          <Badge variant="outline" className="border-green-600/50 text-green-600">Active</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-1">
                          {/* Only owner can promote/demote admins */}
                          {isOwner && u.role === "user" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Promote to Admin"
                              onClick={() => handleAction("promote", u.id, "Promote to admin")}>
                              <ShieldCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {isOwner && u.role === "admin" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Remove Admin"
                              onClick={() => handleAction("demote", u.id, "Remove admin role")}>
                              <ShieldOff className="h-4 w-4" />
                            </Button>
                          )}

                          {u.id !== currentUser?.id && u.role !== "owner" && (
                            <>
                              {u.banned ? (
                                <Button variant="ghost" size="icon" className="h-8 w-8" title="Unsuspend"
                                  onClick={() => handleAction("unsuspend", u.id, "Unsuspend user")}>
                                  <Unlock className="h-4 w-4" />
                                </Button>
                              ) : (
                                <Button variant="ghost" size="icon" className="h-8 w-8" title="Suspend"
                                  onClick={() => handleAction("suspend", u.id, "Suspend user")}>
                                  <Ban className="h-4 w-4" />
                                </Button>
                              )}

                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" title="Delete User">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete User</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete {u.email}. This action cannot be undone.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleAction("delete", u.id, "Delete user")}>
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </>
                          )}
                        </div>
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

export default UserManagement;
