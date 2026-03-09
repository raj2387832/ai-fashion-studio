import { Eye, X } from "lucide-react";
import { useDemo } from "@/contexts/DemoContext";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const DemoBanner = () => {
  const { isDemo, exitDemo } = useDemo();
  const navigate = useNavigate();

  if (!isDemo) return null;

  const handleExit = () => {
    exitDemo();
    navigate("/");
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-primary text-primary-foreground">
      <div className="flex items-center justify-center gap-3 px-4 py-2 text-sm font-medium">
        <Eye className="h-4 w-4" />
        <span>Demo Mode — You're viewing the admin panel as a preview. All actions are disabled.</span>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleExit}
          className="ml-2 h-7 rounded-lg text-xs gap-1"
        >
          <X className="h-3 w-3" /> Exit Demo
        </Button>
      </div>
    </div>
  );
};
