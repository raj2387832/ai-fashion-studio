import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/json",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    // Check if caller is owner or admin
    const { data: isOwner } = await adminClient.rpc("has_role", { _user_id: user.id, _role: "owner" });
    const { data: isAdmin } = await adminClient.rpc("has_role", { _user_id: user.id, _role: "admin" });

    if (!isOwner && !isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden" }), { status: 403, headers: corsHeaders });
    }

    const { action, target_user_id, role } = await req.json();

    // Check target user role for protection
    const getTargetRole = async (targetId: string) => {
      const { data: targetIsOwner } = await adminClient.rpc("has_role", { _user_id: targetId, _role: "owner" });
      if (targetIsOwner) return "owner";
      const { data: targetIsAdmin } = await adminClient.rpc("has_role", { _user_id: targetId, _role: "admin" });
      if (targetIsAdmin) return "admin";
      return "user";
    };

    switch (action) {
      case "promote": {
        // Only owner can promote to admin
        if (!isOwner) {
          return new Response(JSON.stringify({ error: "Only the owner can promote users" }), { status: 403, headers: corsHeaders });
        }
        const { error } = await adminClient.from("user_roles").upsert(
          { user_id: target_user_id, role: role || "admin" },
          { onConflict: "user_id,role" }
        );
        if (error) throw error;
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      case "demote": {
        // Only owner can demote admins
        if (!isOwner) {
          return new Response(JSON.stringify({ error: "Only the owner can demote admins" }), { status: 403, headers: corsHeaders });
        }
        const targetRole = await getTargetRole(target_user_id);
        if (targetRole === "owner") {
          return new Response(JSON.stringify({ error: "Cannot demote the owner" }), { status: 403, headers: corsHeaders });
        }
        const { error } = await adminClient.from("user_roles").delete()
          .eq("user_id", target_user_id).eq("role", "admin");
        if (error) throw error;
        await adminClient.from("user_roles").upsert(
          { user_id: target_user_id, role: "user" },
          { onConflict: "user_id,role" }
        );
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      case "suspend": {
        const targetRole = await getTargetRole(target_user_id);
        if (targetRole === "owner") {
          return new Response(JSON.stringify({ error: "Cannot suspend the owner" }), { status: 403, headers: corsHeaders });
        }
        // Admins can't suspend other admins, only owner can
        if (targetRole === "admin" && !isOwner) {
          return new Response(JSON.stringify({ error: "Only the owner can suspend admins" }), { status: 403, headers: corsHeaders });
        }
        const { error } = await adminClient.auth.admin.updateUserById(target_user_id, { ban_duration: "876000h" });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      case "unsuspend": {
        const { error } = await adminClient.auth.admin.updateUserById(target_user_id, { ban_duration: "none" });
        if (error) throw error;
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      case "delete": {
        const targetRole = await getTargetRole(target_user_id);
        if (targetRole === "owner") {
          return new Response(JSON.stringify({ error: "Cannot delete the owner" }), { status: 403, headers: corsHeaders });
        }
        if (targetRole === "admin" && !isOwner) {
          return new Response(JSON.stringify({ error: "Only the owner can delete admins" }), { status: 403, headers: corsHeaders });
        }
        const { error } = await adminClient.auth.admin.deleteUser(target_user_id);
        if (error) throw error;
        return new Response(JSON.stringify({ success: true }), { headers: corsHeaders });
      }
      case "list": {
        const { data: { users }, error } = await adminClient.auth.admin.listUsers({ perPage: 100 });
        if (error) throw error;
        const { data: roles } = await adminClient.from("user_roles").select("*");
        const enriched = users.map((u: any) => ({
          id: u.id,
          email: u.email,
          full_name: u.user_metadata?.full_name || "",
          created_at: u.created_at,
          banned: !!u.banned_until && new Date(u.banned_until) > new Date(),
          role: roles?.find((r: any) => r.user_id === u.id)?.role || "user",
        }));
        return new Response(JSON.stringify({ users: enriched }), { headers: corsHeaders });
      }
      default:
        return new Response(JSON.stringify({ error: "Invalid action" }), { status: 400, headers: corsHeaders });
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers: corsHeaders });
  }
});
