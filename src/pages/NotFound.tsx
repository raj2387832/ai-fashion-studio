import { Link } from "react-router-dom";
import { Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
    <div className="absolute inset-0 -z-10">
      <div className="absolute top-1/3 left-1/4 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      <div className="absolute bottom-1/3 right-1/4 h-64 w-64 rounded-full bg-accent/5 blur-3xl" />
    </div>

    <Sparkles className="h-12 w-12 text-primary mb-6" />
    <h1 className="font-serif text-6xl font-bold text-foreground">404</h1>
    <p className="mt-4 text-xl text-muted-foreground">This page doesn't exist</p>
    <p className="mt-2 text-sm text-muted-foreground">The page you're looking for may have been moved or deleted.</p>
    <div className="mt-8 flex gap-3">
      <Link to="/">
        <Button className="gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Button>
      </Link>
      <Link to="/dashboard">
        <Button variant="outline">Go to Dashboard</Button>
      </Link>
    </div>
  </div>
);

export default NotFound;
