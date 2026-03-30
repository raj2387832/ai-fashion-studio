import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Ban, Trash2, ShieldCheck, ShieldOff, Unlock, Crown, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useDemo } from "@/contexts/DemoContext";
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

const DEMO_USERS: ManagedUser[] = [
  { id: "1", email: "admin@aifashionstudio.com", full_name: "Studio Admin", created_at: "2025-01-15T10:00:00Z", banned: false, role: "owner" },
  { id: "2", email: "sarah.chen@gmail.com", full_name: "Sarah Chen", created_at: "2025-02-20T14:30:00Z", banned: false, role: "admin" },
  { id: "3", email: "james.wilson@outlook.com", full_name: "James Wilson", created_at: "2025-03-05T09:15:00Z", banned: false, role: "user" },
  { id: "4", email: "priya.sharma@yahoo.com", full_name: "Priya Sharma", created_at: "2025-04-12T11:45:00Z", banned: false, role: "user" },
  { id: "5", email: "alex.rivera@proton.me", full_name: "Alex Rivera", created_at: "2025-05-01T16:20:00Z", banned: false, role: "user" },
  { id: "6", email: "mika.tanaka@gmail.com", full_name: "Mika Tanaka", created_at: "2025-06-18T08:00:00Z", banned: false, role: "user" },
  { id: "7", email: "emma.jones@icloud.com", full_name: "Emma Jones", created_at: "2025-07-22T13:10:00Z", banned: true, role: "user" },
  { id: "8", email: "liam.brown@hotmail.com", full_name: "Liam Brown", created_at: "2025-08-30T10:05:00Z", banned: false, role: "user" },
  { id: "9", email: "nina.patel@gmail.com", full_name: "Nina Patel", created_at: "2025-09-14T15:45:00Z", banned: false, role: "user" },
  { id: "10", email: "carlos.garcia@outlook.com", full_name: "Carlos Garcia", created_at: "2025-10-02T07:30:00Z", banned: false, role: "user" },
];

const UserManagement = () => {
  const { user: currentUser, isOwner, isBuiltInAdmin } = useAuth();
  const { isDemo } = useDemo();
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingDemoData, setUsingDemoData] = useState(false);

  const fetchUsers = async () => {
    if (isDemo || isBuiltInAdmin) {
      setUsers(DEMO_USERS);
      setUsingDemoData(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, full_name, created_at")
        .order("created_at", { ascending: true });

      if (profilesError) throw profilesError;

      const { data: roles } = await supabase
        .from("user_roles")
        .select("user_id, role");

      const roleMap: Record<string, string> = {};
      if (roles) {
        for (const r of roles) {
          if (!roleMap[r.user_id] || r.role === "owner" || (r.role === "admin" && roleMap[r.user_id] === "user")) {
            roleMap[r.user_id] = r.role;
          }
        }
      }

      const mappedUsers: ManagedUser[] = (profiles || []).map((p) => ({
        id: p.id,
        email: "",
        full_name: p.full_name || "No name",
        created_at: p.created_at,
        banned: false,
        role: roleMap[p.id] || "user",
      }));

      if (mappedUsers.length > 0) {
        setUsers(mappedUsers);
        setUsingDemoData(false);
      } else {
        setUsers(DEMO_USERS);
        setUsingDemoData(true);
      }
    } catch {
      setUsers(DEMO_USERS);
      setUsingDemoData(true);
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, [isDemo, isBuiltInAdmin]);

  const handleAction = async (action: string, targetId: string, label: string) => {
    if (targetId === currentUser?.id) {
      toast.error("You cannot perform this action on yourself.");
      return;
    }

    if (usingDemoData || isBuiltInAdmin) {
      if (action === "promote") {
        setUsers(prev => prev.map(u => u.id === targetId ? { ...u, role: "admin" } : u));
        toast.success(`${label} successful (preview only)`);
      } else if (action === "demote") {
        setUsers(prev => prev.map(u => u.id === targetId ? { ...u, role: "user" } : u));
        toast.success(`${label} successful (preview only)`);
      } else if (action === "suspend") {
        setUsers(prev => prev.map(u => u.id === targetId ? { ...u, banned: true } : u));
        toast.success(`${label} successful (preview only)`);
      } else if (action === "unsuspend") {
        setUsers(prev => prev.map(u => u.id === targetId ? { ...u, banned: false } : u));
        toast.success(`${label} successful (preview only)`);
      } else if (action === "delete") {
        setUsers(prev => prev.filter(u => u.id !== targetId));
        toast.success(`${label} successful (preview only)`);
      }
      return;
    }

    try {
      if (action === "promote") {
        const { error } = await supabase.from("user_roles").insert({ user_id: targetId, role: "admin" as any });
        if (error) throw error;
      } else if (action === "demote") {
        const { error } = await supabase.from("user_roles").delete().eq("user_id", targetId).eq("role", "admin" as any);
        if (error) throw error;
      } else if (action === "delete") {
        await supabase.from("user_roles").delete().eq("user_id", targetId);
        await supabase.from("profiles").delete().eq("id", targetId);
      }
      toast.success(`${label} successful`);
      fetchUsers();
    } catch {
      toast.error(`Failed to ${label}`);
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

      {usingDemoData && (
        <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-700 dark:text-yellow-400">
          Showing sample data. {isBuiltInAdmin ? "Sign in with a Supabase admin account to manage real users." : "No registered users found yet."}
        </div>
      )}

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Badge variant="outline" className="text-muted-foreground">{filtered.length} users</Badge>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={fetchUsers} title="Refresh">
          <RefreshCw className="h-4 w-4" />
        </Button>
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
                        {u.email && <p className="text-xs text-muted-foreground">{u.email}</p>}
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
                          {(isOwner || isDemo || isBuiltInAdmin) && u.role === "user" && (
                            <Button variant="ghost" size="icon" className="h-8 w-8" title="Promote to Admin"
                              onClick={() => handleAction("promote", u.id, "Promote to admin")}>
                              <ShieldCheck className="h-4 w-4" />
                            </Button>
                          )}
                          {(isOwner || isDemo || isBuiltInAdmin) && u.role === "admin" && (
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
                                      This will permanently delete {u.email || u.full_name}. This action cannot be undone.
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
