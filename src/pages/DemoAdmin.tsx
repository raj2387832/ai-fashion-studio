import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";

const DemoAdmin = () => {
  const { enterDemo } = useDemo();
  const navigate = useNavigate();

  useEffect(() => {
    enterDemo();
    navigate("/admin", { replace: true });
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  );
};

export default DemoAdmin;
