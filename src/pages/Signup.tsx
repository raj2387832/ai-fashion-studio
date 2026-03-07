import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { toast.error("Please fill in all fields"); return; }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    setLoading(true);
    const { error } = await signUp(email, password, name);
    setLoading(false);
    if (error) {
      toast.error(error.message || "Signup failed");
    } else {
      toast.success("Account created! Check your email for verification.");
      navigate("/login");
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="relative hidden w-1/2 overflow-hidden bg-gradient-to-br from-accent via-accent/90 to-primary lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 h-64 w-64 rounded-full bg-primary-foreground/5 blur-3xl" />
          <div className="absolute bottom-40 left-10 h-80 w-80 rounded-full bg-primary/20 blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-between h-full p-12">
          <Link to="/" className="flex items-center gap-2 font-serif text-xl font-bold text-accent-foreground">
            <Sparkles className="h-6 w-6" />
            AI Fashion Studio
          </Link>
          <div className="space-y-8">
            <h2 className="font-serif text-4xl font-bold leading-tight text-accent-foreground">Start your creative journey today</h2>
            <div className="space-y-4">
              {["5 free AI generations to get started", "Access to all fashion AI tools", "No credit card required", "Upgrade anytime for more power"].map((text) => (
                <div key={text} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-accent-foreground/80 shrink-0" />
                  <span className="text-sm font-medium text-accent-foreground/90">{text}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-accent-foreground/60">Join 10,000+ fashion creators</p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-center bg-background px-6">
        <Card className="w-full max-w-md border-0 shadow-none bg-transparent">
          <CardHeader className="text-center lg:text-left">
            <Link to="/" className="mx-auto mb-6 flex items-center gap-2 font-serif text-xl font-bold text-foreground lg:hidden">
              <Sparkles className="h-6 w-6 text-primary" />
              AI Fashion Studio
            </Link>
            <CardTitle className="font-serif text-3xl">Create Account</CardTitle>
            <CardDescription className="text-base">Start transforming your fashion photos with AI</CardDescription>
          </CardHeader>
          <form onSubmit={handleSignup}>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? "text" : "password"} placeholder="Min 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-10" />
                  <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
              <Button type="submit" className="w-full h-11 shadow-lg shadow-primary/20" disabled={loading}>
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </CardContent>
          </form>
          <CardFooter className="justify-center lg:justify-start">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Signup;
