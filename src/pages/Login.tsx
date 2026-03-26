import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Eye, EyeOff, Shirt, Palette, Camera, Info } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const DEMO_EMAIL = "demo@aifashionstudio.com";
const DEMO_PASSWORD = "demo123456";
const ADMIN_EMAIL = "admin@aifashionstudio.com";
const ADMIN_PASSWORD = "thewordofworldisthewayofliVING123@#";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Please fill in all fields"); return; }
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      toast.error(error.message || "Invalid credentials");
    } else {
      toast.success("Welcome back!");
      navigate("/dashboard");
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    toast.info("Demo credentials filled. Click 'Sign In' to continue.");
  };

  const fillAdmin = () => {
    setEmail(ADMIN_EMAIL);
    setPassword(ADMIN_PASSWORD);
    toast.info("Admin credentials filled. Click 'Sign In' to continue.");
  };

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0">
          <div className="absolute top-20 left-20 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
          <div className="absolute bottom-40 right-10 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          <Link to="/" className="flex items-center gap-2 font-serif text-xl font-bold text-primary-foreground">
            <Sparkles className="h-6 w-6" />
            AI Fashion Studio
          </Link>
          <div className="space-y-8">
            <h2 className="font-serif text-4xl font-bold leading-tight text-primary-foreground">
              Your AI-powered fashion transformation starts here
            </h2>
            <div className="space-y-4">
              {[
                { icon: Shirt, text: "Change clothing styles instantly" },
                { icon: Palette, text: "Generate unique outfit variations" },
                { icon: Camera, text: "Create professional photoshoots" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/15">
                    <item.icon className="h-5 w-5 text-primary-foreground" />
                  </div>
                  <span className="text-sm font-medium text-primary-foreground/90">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-primary-foreground/60">Trusted by 10,000+ fashion creators worldwide</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-background px-6">
        <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
          <CardHeader className="text-center lg:text-left">
            <Link to="/" className="mx-auto mb-6 flex items-center gap-2 font-serif text-xl font-bold text-foreground lg:hidden">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Fashion Studio
            </Link>
            <CardTitle className="font-serif text-3xl">Welcome Back</CardTitle>
            <CardDescription className="text-base">Sign in to your account to continue</CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="space-y-5">
              <button
                type="button"
                onClick={fillAdmin}
                className="w-full rounded-xl border border-orange-500/30 bg-orange-500/5 p-4 text-left hover:bg-orange-500/10 transition-colors"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-orange-600 dark:text-orange-400">
                  <Info className="h-4 w-4" />
                  Admin Account
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Click to fill admin credentials — full owner access to all features.
                </p>
                <div className="mt-2 flex flex-col gap-1 rounded-lg bg-background/60 px-3 py-2 text-xs font-mono">
                  <span><span className="text-muted-foreground">Email:</span> <span className="text-foreground font-medium">{ADMIN_EMAIL}</span></span>
                  <span><span className="text-muted-foreground">Password:</span> <span className="text-foreground font-medium truncate">{"••••••••••••"}</span></span>
                </div>
              </button>

              <button
                type="button"
                onClick={fillDemo}
                className="w-full rounded-xl border border-primary/20 bg-primary/5 p-4 text-left hover:bg-primary/10 transition-colors"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-primary">
                  <Info className="h-4 w-4" />
                  Demo Account Available
                </div>
                <p className="text-xs text-muted-foreground mt-1.5">
                  Click to fill demo credentials and sign in to explore the app.
                </p>
                <div className="mt-2 flex flex-col gap-1 rounded-lg bg-background/60 px-3 py-2 text-xs font-mono">
                  <span><span className="text-muted-foreground">Email:</span> <span className="text-foreground font-medium">{DEMO_EMAIL}</span></span>
                  <span><span className="text-muted-foreground">Password:</span> <span className="text-foreground font-medium">{DEMO_PASSWORD}</span></span>
                </div>
              </button>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">Forgot password?</Link>
                </div>
                <div className="relative">
                  <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-10" />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button type="submit" className="w-full h-11 shadow-lg shadow-primary/20" disabled={loading}>
                {loading ? "Signing in..." : "Sign In"}
              </Button>
            </CardContent>
          </form>
          <CardFooter className="justify-center lg:justify-start">
            <p className="text-sm text-muted-foreground">
              Don't have an account?{" "}
              <Link to="/signup" className="font-semibold text-primary hover:underline">Sign up</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Login;
