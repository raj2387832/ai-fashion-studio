import { useDemo } from "@/contexts/DemoContext";
import { toast } from "sonner";
import { Eye } from "lucide-react";

/**
 * Hook that returns a guard function for demo mode.
 * Call `guardDemo()` before any mutation — it shows a toast and returns true if blocked.
 */
export const useDemoGuard = () => {
  const { isDemo } = useDemo();

  const guardDemo = (action = "This action") => {
    if (isDemo) {
      toast.info(`${action} is disabled in demo mode`, {
        description: "This is a read-only preview of the admin panel.",
        icon: <Eye className="h-4 w-4" />,
      });
      return true;
    }
    return false;
  };

  return { isDemo, guardDemo };
};
