import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

type AppRole = "owner" | "admin" | "moderator" | "user";

const ADMIN_TOKEN_KEY = "admin_session_token";
const ADMIN_USER_KEY = "admin_session_user";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  role: AppRole;
  isOwner: boolean;
  isAdmin: boolean;
  isBuiltInAdmin: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: any }>;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: any }>;
  updatePassword: (password: string) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<AppRole>("user");
  const [isBuiltInAdmin, setIsBuiltInAdmin] = useState(false);

  const isOwner = role === "owner";
  const isAdmin = role === "admin" || role === "owner";

  const checkRole = async (userId: string) => {
    try {
      const { data: ownerData } = await supabase.rpc("has_role", { _user_id: userId, _role: "owner" as any });
      if (ownerData) { setRole("owner"); return; }
      const { data: adminData } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
      if (adminData) { setRole("admin"); return; }
      setRole("user");
    } catch {
      setRole("user");
    }
  };

  const restoreBuiltInAdmin = async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return false;
    try {
      const response = await fetch("/api/admin-session", {
        headers: { "x-admin-token": token },
      });
      const data = await response.json();
      if (data.valid && data.user) {
        setUser(data.user as any);
        setSession({ access_token: token } as any);
        setRole("owner");
        setIsBuiltInAdmin(true);
        return true;
      }
    } catch {}
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
    return false;
  };

  useEffect(() => {
    let mounted = true;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, sess) => {
        if (!mounted) return;
        if (localStorage.getItem(ADMIN_TOKEN_KEY)) return;
        setSession(sess);
        setUser(sess?.user ?? null);
        if (sess?.user) {
          setTimeout(() => checkRole(sess.user.id), 0);
        } else {
          setRole("user");
        }
        setLoading(false);
      }
    );

    const init = async () => {
      const restored = await restoreBuiltInAdmin();
      if (restored) {
        if (mounted) setLoading(false);
        return;
      }

      supabase.auth.getSession().then(({ data: { session: sess } }) => {
        if (!mounted) return;
        if (localStorage.getItem(ADMIN_TOKEN_KEY)) return;
        setSession(sess);
        setUser(sess?.user ?? null);
        if (sess?.user) {
          checkRole(sess.user.id);
        }
        setLoading(false);
      });
    };

    init();
    return () => { mounted = false; subscription.unsubscribe(); };
  }, []);

  const signIn = async (email: string, password: string) => {
    try {
      const response = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        localStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(data.user));
        setUser(data.user as any);
        setSession({ access_token: data.token } as any);
        setRole("owner");
        setIsBuiltInAdmin(true);
        return { error: null };
      }
    } catch {}

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setIsBuiltInAdmin(false);
    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin },
    });
    return { error };
  };

  const signOut = async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      try {
        await fetch("/api/admin-logout", {
          method: "POST",
          headers: { "x-admin-token": token },
        });
      } catch {}
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      localStorage.removeItem(ADMIN_USER_KEY);
    }
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setRole("user");
    setIsBuiltInAdmin(false);
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error };
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, role, isOwner, isAdmin, isBuiltInAdmin, signUp, signIn, signOut, resetPassword, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
};
