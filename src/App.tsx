import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { DemoProvider } from "@/contexts/DemoContext";
import { ProtectedRoute, AdminRoute } from "@/components/ProtectedRoute";

// Layouts
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Pricing = lazy(() => import("./pages/Pricing"));
const Documentation = lazy(() => import("./pages/Documentation"));
const DemoAdmin = lazy(() => import("./pages/DemoAdmin"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Profile = lazy(() => import("./pages/Profile"));
const Billing = lazy(() => import("./pages/Billing"));
const GenerationHistory = lazy(() => import("./pages/GenerationHistory"));
const RedeemPromo = lazy(() => import("./pages/RedeemPromo"));

// AI Tools
const ClothesChanger = lazy(() => import("./pages/tools/ClothesChanger"));
const OutfitGenerator = lazy(() => import("./pages/tools/OutfitGenerator"));
const BackgroundChanger = lazy(() => import("./pages/tools/BackgroundChanger"));
const FashionPhotoshoot = lazy(() => import("./pages/tools/FashionPhotoshoot"));
const ImageGenerator = lazy(() => import("./pages/tools/ImageGenerator"));
const ObjectRemover = lazy(() => import("./pages/tools/ObjectRemover"));
const HairstyleChanger = lazy(() => import("./pages/tools/HairstyleChanger"));

// Admin
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const PlanManagement = lazy(() => import("./pages/admin/PlanManagement"));
const AISettings = lazy(() => import("./pages/admin/AISettings"));
const StripeSettings = lazy(() => import("./pages/admin/StripeSettings"));
const ContentManagement = lazy(() => import("./pages/admin/ContentManagement"));
const Analytics = lazy(() => import("./pages/admin/Analytics"));
const WatermarkSettings = lazy(() => import("./pages/admin/WatermarkSettings"));
const PromoCodeManagement = lazy(() => import("./pages/admin/PromoCodeManagement"));

const queryClient = new QueryClient();

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center bg-background">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <DemoProvider>
          <Suspense fallback={<Loading />}>
            <Routes>
              {/* Public */}
              <Route path="/" element={<Index />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/docs" element={<Documentation />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/demo" element={<DemoAdmin />} />

              {/* Dashboard (user) - Protected */}
              <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/billing" element={<Billing />} />
                <Route path="/history" element={<GenerationHistory />} />
                <Route path="/tools/clothes-changer" element={<ClothesChanger />} />
                <Route path="/tools/hairstyle-changer" element={<HairstyleChanger />} />
                <Route path="/tools/outfit-generator" element={<OutfitGenerator />} />
                <Route path="/tools/background-changer" element={<BackgroundChanger />} />
                <Route path="/tools/fashion-photoshoot" element={<FashionPhotoshoot />} />
                <Route path="/tools/image-generator" element={<ImageGenerator />} />
                <Route path="/tools/object-remover" element={<ObjectRemover />} />
                <Route path="/redeem" element={<RedeemPromo />} />
              </Route>

              {/* Admin - Protected with admin role */}
              <Route element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/promo-codes" element={<PromoCodeManagement />} />
                <Route path="/admin/plans" element={<PlanManagement />} />
                <Route path="/admin/stripe" element={<StripeSettings />} />
                <Route path="/admin/ai-settings" element={<AISettings />} />
                <Route path="/admin/content" element={<ContentManagement />} />
                <Route path="/admin/analytics" element={<Analytics />} />
                <Route path="/admin/watermark" element={<WatermarkSettings />} />
              </Route>

              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
          </DemoProvider>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
