import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const navigate = useNavigate();
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Please enter your email"); return; }
    setLoading(true);
    const { error } = await resetPassword(email);
    setLoading(false);
    if (error) {
      toast.error(error.message);
    } else {
      setSent(true);
      toast.success("Reset link sent! Check your email.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute bottom-1/3 right-1/4 h-64 w-64 rounded-full bg-accent/5 blur-3xl" />
      </div>
      <Card className="w-full max-w-md border-border">
        <CardHeader className="text-center">
          <Link to="/" className="mx-auto mb-4 flex items-center gap-2 font-serif text-xl font-bold text-foreground">
            <Sparkles className="h-6 w-6 text-primary" />
            AI Fashion Studio
          </Link>
          <CardTitle className="font-serif text-2xl">Reset Password</CardTitle>
          <CardDescription>{sent ? "Check your email for the reset link" : "Enter your email to receive a password reset link"}</CardDescription>
        </CardHeader>
        {!sent ? (
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11" />
              </div>
              <Button type="submit" className="w-full h-11" disabled={loading}>{loading ? "Sending..." : "Send Reset Link"}</Button>
              <Button type="button" variant="ghost" className="w-full gap-1" onClick={() => navigate("/login")}><ArrowLeft className="h-4 w-4" /> Back to login</Button>
            </CardContent>
          </form>
        ) : (
          <CardContent className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">We sent a reset link to <strong className="text-foreground">{email}</strong></p>
            <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>Back to Login</Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
};

export default ForgotPassword;
