import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDemo } from "@/contexts/DemoContext";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import {
  BookOpen, Server, Palette, Shield, Key, CreditCard, Layers,
  Settings, Image, Users, Sparkles, ChevronRight, Copy, Check,
  Database, Globe, Zap, Code, MonitorSmartphone, ArrowUp
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const sections = [
  { id: "overview", label: "Overview", icon: BookOpen },
  { id: "requirements", label: "Requirements", icon: Server },
  { id: "installation", label: "Installation", icon: Database },
  { id: "supabase-setup", label: "Database Setup", icon: Globe },
  { id: "ai-config", label: "AI Configuration", icon: Sparkles },
  { id: "stripe-config", label: "Payments Setup", icon: CreditCard },
  { id: "admin-panel", label: "Admin Panel", icon: Shield },
  { id: "tools-overview", label: "AI Tools", icon: Image },
  { id: "customization", label: "Customization", icon: Palette },
  { id: "deployment", label: "Deployment", icon: Zap },
  { id: "troubleshooting", label: "Troubleshooting", icon: Settings },
  { id: "support", label: "Support", icon: Users },
];

function CodeBlock({ code, language = "bash" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="relative group rounded-xl border border-border bg-muted/50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/80">
        <span className="text-xs font-mono text-muted-foreground">{language}</span>
        <button onClick={handleCopy} className="text-muted-foreground hover:text-foreground transition-colors">
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono text-foreground leading-relaxed">{code}</pre>
    </div>
  );
}

function StepCard({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-bold">
          {step}
        </div>
        <div className="w-px flex-1 bg-border mt-2" />
      </div>
      <div className="pb-8">
        <h4 className="font-serif text-lg font-semibold text-foreground mb-2">{title}</h4>
        <div className="text-muted-foreground text-sm leading-relaxed space-y-3">{children}</div>
      </div>
    </div>
  );
}

const Documentation = () => {
  const [activeSection, setActiveSection] = useState("overview");
  const { enterDemo } = useDemo();
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="pt-28 pb-12 border-b border-border">
        <div className="container mx-auto px-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl">
            <Badge variant="outline" className="mb-4 font-display tracking-wider text-xs">
              <BookOpen className="h-3 w-3 mr-1.5" /> DOCUMENTATION
            </Badge>
            <h1 className="font-serif text-4xl md:text-5xl font-bold text-foreground leading-tight">
              Setup & Configuration <span className="text-primary">Guide</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground max-w-2xl leading-relaxed">
              Everything you need to install, configure, and customize AI Fashion Studio for your business. Follow this guide to get your SaaS platform running in minutes.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <Button onClick={() => { enterDemo(); navigate("/admin"); }} className="rounded-xl gap-2 shadow-md shadow-primary/20">
                <Sparkles className="h-4 w-4" /> Try Live Admin Demo
              </Button>
              <div className="rounded-xl border border-border bg-muted/50 px-4 py-2.5 text-sm">
                <span className="text-muted-foreground">Demo login: </span>
                <span className="font-mono font-medium text-foreground">demo@aifashionstudio.com</span>
                <span className="text-muted-foreground mx-1.5">·</span>
                <span className="font-mono font-medium text-foreground">demo123456</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        <div className="flex gap-12">
          {/* Sidebar Navigation */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-28">
              <p className="editorial-label mb-4">ON THIS PAGE</p>
              <nav className="space-y-1">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => scrollToSection(s.id)}
                    className={`flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                      activeSection === s.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <s.icon className="h-4 w-4 shrink-0" />
                    {s.label}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 max-w-3xl space-y-16">
            {/* Overview */}
            <section id="overview">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Overview</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                AI Fashion Studio is a production-ready SaaS platform that provides AI-powered fashion tools for virtual try-ons, outfit generation, background replacement, and more. Built with modern technologies and designed for scalability.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { icon: Layers, title: "6+ AI Tools", desc: "Clothes Changer, Outfit Generator, Background Changer, Fashion Photoshoot, Image Generator, Object Remover" },
                  { icon: Shield, title: "Full Admin Panel", desc: "User management, plan management, AI settings, watermark controls, analytics, and content management" },
                  { icon: CreditCard, title: "Stripe-Ready Billing", desc: "Subscription plans, promo codes, generation limits, and automated billing cycle management" },
                  { icon: Code, title: "Modern Stack", desc: "React 18, TypeScript, Tailwind CSS, Supabase, Framer Motion, and shadcn/ui components" },
                ].map((f) => (
                  <Card key={f.title} className="border-border">
                    <CardContent className="p-5">
                      <f.icon className="h-5 w-5 text-primary mb-3" />
                      <h4 className="font-serif font-semibold text-foreground text-sm">{f.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{f.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Requirements */}
            <section id="requirements">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Requirements</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">Before you begin, ensure you have the following:</p>
              <div className="space-y-3">
                {[
                  { label: "Node.js", version: "18+", desc: "JavaScript runtime" },
                  { label: "npm / yarn / bun", version: "Latest", desc: "Package manager" },
                  { label: "Supabase Account", version: "Free tier works", desc: "Backend & database" },
                  { label: "Google AI Studio", version: "API Key", desc: "For Gemini AI image generation" },
                  { label: "Stripe Account", version: "Optional", desc: "For payment processing" },
                ].map((r) => (
                  <div key={r.label} className="flex items-center gap-4 rounded-lg border border-border p-4">
                    <ChevronRight className="h-4 w-4 text-primary shrink-0" />
                    <div className="flex-1">
                      <span className="text-sm font-medium text-foreground">{r.label}</span>
                      <span className="text-xs text-muted-foreground ml-2">{r.desc}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px]">{r.version}</Badge>
                  </div>
                ))}
              </div>
            </section>

            {/* Installation */}
            <section id="installation">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Installation</h2>
              <div className="space-y-0">
                <StepCard step={1} title="Clone the Repository">
                  <p>Download and extract the project files, then navigate to the project directory.</p>
                  <CodeBlock code={`cd ai-fashion-studio`} />
                </StepCard>
                <StepCard step={2} title="Install Dependencies">
                  <p>Install all required packages using your preferred package manager.</p>
                  <CodeBlock code={`npm install\n# or\nyarn install\n# or\nbun install`} />
                </StepCard>
                <StepCard step={3} title="Set Up Environment Variables">
                  <p>Create a <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">.env</code> file in the project root with your Supabase credentials:</p>
                  <CodeBlock code={`VITE_SUPABASE_URL=https://your-project.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key\nVITE_SUPABASE_PROJECT_ID=your-project-id`} language="env" />
                </StepCard>
                <StepCard step={4} title="Start Development Server">
                  <p>Run the development server and open your browser.</p>
                  <CodeBlock code={`npm run dev`} />
                  <p className="mt-2">The app will be available at <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">http://localhost:5173</code></p>
                </StepCard>
              </div>
            </section>

            {/* Supabase Setup */}
            <section id="supabase-setup">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Database Setup</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                The application uses Supabase for authentication, database, and storage. Follow these steps to configure your Supabase project:
              </p>
              <div className="space-y-0">
                <StepCard step={1} title="Create a Supabase Project">
                  <p>Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">supabase.com</a> and create a new project. Copy your project URL and anon key from the API settings.</p>
                </StepCard>
                <StepCard step={2} title="Run Database Migrations">
                  <p>Execute the SQL migrations found in the <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">supabase/migrations/</code> folder. Run them in order in the Supabase SQL Editor.</p>
                  <p>This creates all required tables:</p>
                  <ul className="list-disc list-inside space-y-1 mt-2">
                    <li><strong>profiles</strong> — User profile data</li>
                    <li><strong>user_roles</strong> — Role-based access (owner, admin, user)</li>
                    <li><strong>plans</strong> — Subscription plan definitions</li>
                    <li><strong>user_subscriptions</strong> — Active user subscriptions</li>
                    <li><strong>generations</strong> — AI generation history</li>
                    <li><strong>clothing_styles</strong> — Admin-managed style presets</li>
                    <li><strong>admin_settings</strong> — System configuration</li>
                    <li><strong>promo_codes</strong> — Promotional codes system</li>
                  </ul>
                </StepCard>
                <StepCard step={3} title="Create Storage Bucket">
                  <p>Create a public storage bucket called <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">style-images</code> in your Supabase dashboard for storing style reference images.</p>
                </StepCard>
                <StepCard step={4} title="Deploy Edge Functions">
                  <p>Deploy the three edge functions using the Supabase CLI:</p>
                  <CodeBlock code={`supabase functions deploy ai-fashion-generate\nsupabase functions deploy generate-style-image\nsupabase functions deploy apply-watermark`} />
                </StepCard>
                <StepCard step={5} title="First User = Owner">
                  <p>The first user to sign up automatically gets the <strong>owner</strong> role with full admin access. All subsequent users get the <strong>user</strong> role. You can manage roles from the Admin Panel.</p>
                </StepCard>
              </div>
            </section>

            {/* AI Configuration */}
            <section id="ai-config">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">AI Configuration</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                All AI tools are powered by Google Gemini's image generation model. You need a single API key to enable all tools.
              </p>
              <Card className="border-border mb-6">
                <CardHeader>
                  <CardTitle className="font-serif text-lg flex items-center gap-2">
                    <Key className="h-5 w-5 text-primary" />
                    Getting Your API Key
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-muted-foreground">
                  <ol className="list-decimal list-inside space-y-2">
                    <li>Go to <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer" className="text-primary underline">Google AI Studio</a></li>
                    <li>Sign in with your Google account</li>
                    <li>Click "Create API Key" and select a project</li>
                    <li>Copy the generated key</li>
                    <li>In your app, go to <strong>Admin Panel → AI Providers</strong></li>
                    <li>Paste the key and click Save</li>
                    <li>Click "Test Connection" to verify</li>
                  </ol>
                </CardContent>
              </Card>
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-primary" /> Rate Limits
                </h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• <strong>Free tier:</strong> 15 requests/minute, 1,500 requests/day</li>
                  <li>• <strong>Pay-as-you-go:</strong> Higher limits based on Google Cloud billing</li>
                  <li>• The app includes automatic retry logic with exponential backoff for transient rate limits</li>
                  <li>• Daily quota exhaustion is detected and shows a clear message to users</li>
                </ul>
              </div>
            </section>

            {/* Stripe Configuration */}
            <section id="stripe-config">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Payments Setup (Optional)</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Stripe integration enables subscription billing. If you don't need payments, skip this section — the app works with free plans by default.
              </p>
              <div className="space-y-0">
                <StepCard step={1} title="Create a Stripe Account">
                  <p>Sign up at <a href="https://stripe.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">stripe.com</a> and get your publishable and secret keys from the Developers → API Keys page.</p>
                </StepCard>
                <StepCard step={2} title="Configure in Admin Panel">
                  <p>Go to <strong>Admin Panel → Stripe Settings</strong> and enter both your publishable key and secret key.</p>
                </StepCard>
                <StepCard step={3} title="Create Subscription Plans">
                  <p>Go to <strong>Admin Panel → Plans</strong> to create subscription tiers. Configure name, price, generation limits, and features for each plan.</p>
                </StepCard>
              </div>
            </section>

            {/* Admin Panel */}
            <section id="admin-panel">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Admin Panel</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                The admin panel is accessible at <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">/admin</code> for users with the <strong>owner</strong> or <strong>admin</strong> role.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  { title: "Overview Dashboard", desc: "Total users, generations, revenue, and recent activity at a glance." },
                  { title: "User Management", desc: "View all users, assign roles (owner/admin/moderator/user), and manage accounts." },
                  { title: "Plan Management", desc: "Create and edit subscription plans with custom generation limits and features." },
                  { title: "AI Providers", desc: "Configure your Google Gemini API key. Test connection and view model mappings." },
                  { title: "Content Management", desc: "Manage clothing styles, backgrounds, and presets for each AI tool." },
                  { title: "Watermark Settings", desc: "Enable/disable watermark on free-tier generations. Customize text, position, and opacity." },
                  { title: "Promo Codes", desc: "Create discount and credit promo codes with usage limits and expiry dates." },
                  { title: "Analytics", desc: "View generation statistics, popular tools, user growth, and usage trends." },
                ].map((item) => (
                  <Card key={item.title} className="border-border">
                    <CardContent className="p-4">
                      <h4 className="font-serif font-semibold text-foreground text-sm">{item.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* AI Tools */}
            <section id="tools-overview">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">AI Tools</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">
                Each tool uses Google Gemini's image generation model with carefully crafted prompts for specific fashion use cases.
              </p>
              <div className="space-y-4">
                {[
                  { name: "Clothes Changer", path: "/tools/clothes-changer", desc: "Virtual try-on — upload a photo and change the person's clothing to a selected style or custom description. Supports reference images for exact garment matching." },
                  { name: "Outfit Generator", path: "/tools/outfit-generator", desc: "Generate complete outfit variations. Users can describe a specific outfit or let the AI create creative alternatives. Supports multiple variations." },
                  { name: "Background Changer", path: "/tools/background-changer", desc: "Replace photo backgrounds with preset environments (beach, studio, urban) or custom descriptions. Maintains person's pose and appearance." },
                  { name: "Fashion Photoshoot", path: "/tools/fashion-photoshoot", desc: "Transform casual photos into professional editorial-style fashion photoshoots with selectable styles, poses, and lighting presets." },
                  { name: "Image Generator", path: "/tools/image-generator", desc: "Text-to-image generation for fashion concepts, mood boards, and style references." },
                  { name: "Object Remover", path: "/tools/object-remover", desc: "Canvas-based brush tool for users to paint over unwanted objects/people. AI fills the area with natural background." },
                ].map((tool) => (
                  <div key={tool.name} className="flex gap-4 rounded-xl border border-border p-5 hover:border-primary/30 transition-colors">
                    <Image className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-serif font-semibold text-foreground text-sm">{tool.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tool.desc}</p>
                      <code className="text-[10px] text-muted-foreground font-mono mt-2 inline-block">{tool.path}</code>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Customization */}
            <section id="customization">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Customization</h2>

              {/* Branding */}
              <h3 className="font-serif text-lg font-semibold text-foreground mt-8 mb-3">Branding & Colors</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                All colors are defined as CSS custom properties in <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">src/index.css</code>. The app supports both light and dark themes.
              </p>
              <CodeBlock language="css" code={`:root {
  --primary: 24 80% 50%;        /* Main brand color (orange) */
  --accent: 340 65% 55%;         /* Secondary accent (pink) */
  --background: 40 20% 98%;      /* Page background */
  --foreground: 20 20% 10%;      /* Text color */
  /* ... more tokens */
}

.dark {
  --primary: 24 85% 55%;         /* Adjusted for dark mode */
  --background: 20 15% 8%;
  /* ... */
}`} />

              {/* Typography */}
              <h3 className="font-serif text-lg font-semibold text-foreground mt-8 mb-3">Typography</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                Three font families are used. Change them in the Google Fonts import in <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">src/index.css</code> and the font-family definitions in <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">tailwind.config.ts</code>:
              </p>
              <ul className="text-sm text-muted-foreground space-y-2 mb-4">
                <li>• <strong>Playfair Display</strong> — Headlines (serif, editorial feel)</li>
                <li>• <strong>DM Sans</strong> — Body text (clean, readable)</li>
                <li>• <strong>Space Grotesk</strong> — Labels and UI elements (modern, techy)</li>
              </ul>

              {/* App Name */}
              <h3 className="font-serif text-lg font-semibold text-foreground mt-8 mb-3">Changing App Name</h3>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                The app name "AI Fashion Studio" appears in these files:
              </p>
              <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                <li>• <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">index.html</code> — Page title and meta tags</li>
                <li>• <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">src/components/layout/Navbar.tsx</code> — Header logo text</li>
                <li>• <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">src/components/layout/Footer.tsx</code> — Footer branding</li>
                <li>• <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono">src/pages/Index.tsx</code> — Landing page content</li>
              </ul>

              {/* Pricing */}
              <h3 className="font-serif text-lg font-semibold text-foreground mt-8 mb-3">Pricing Plans</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Plans are fully dynamic and managed through the Admin Panel → Plans. Configure name, price, generation limits, and feature lists. The landing page and dashboard automatically reflect these changes.
              </p>
            </section>

            {/* Deployment */}
            <section id="deployment">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Deployment</h2>
              <p className="text-muted-foreground leading-relaxed mb-6">Build and deploy the frontend to any static hosting provider.</p>
              <CodeBlock code={`# Build for production\nnpm run build\n\n# Output is in the dist/ folder\n# Deploy to Vercel, Netlify, Cloudflare Pages, etc.`} />
              <div className="mt-6 space-y-4">
                <Card className="border-border">
                  <CardContent className="p-4">
                    <h4 className="font-serif font-semibold text-foreground text-sm flex items-center gap-2">
                      <MonitorSmartphone className="h-4 w-4 text-primary" /> Vercel (Recommended)
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Connect your GitHub repo → Vercel auto-detects Vite → add environment variables → deploy. Zero-config.
                    </p>
                  </CardContent>
                </Card>
                <Card className="border-border">
                  <CardContent className="p-4">
                    <h4 className="font-serif font-semibold text-foreground text-sm flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" /> Netlify
                    </h4>
                    <p className="text-xs text-muted-foreground mt-1">
                      Build command: <code className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">npm run build</code> | Publish directory: <code className="px-1 py-0.5 rounded bg-muted text-[10px] font-mono">dist</code>
                    </p>
                  </CardContent>
                </Card>
              </div>
            </section>

            {/* Troubleshooting */}
            <section id="troubleshooting">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Troubleshooting</h2>
              <div className="space-y-4">
                {[
                  {
                    q: "AI generation returns 429 error",
                    a: "Your Gemini API free tier quota is exhausted. Wait for the daily reset (midnight PT) or upgrade to a paid Google AI plan. The app automatically retries transient rate limits with exponential backoff."
                  },
                  {
                    q: "AI generation returns 503 error",
                    a: "The Gemini API key hasn't been configured yet. Go to Admin Panel → AI Providers and add your API key."
                  },
                  {
                    q: "First user doesn't get admin access",
                    a: "Ensure the handle_new_user_role trigger is active in your database. The first user automatically gets the 'owner' role."
                  },
                  {
                    q: "Images not uploading to Content Management",
                    a: "Check that the 'style-images' storage bucket exists and is set to public in your Supabase dashboard."
                  },
                  {
                    q: "Watermark not appearing on generated images",
                    a: "Enable watermark in Admin Panel → Watermark Settings. It only applies to free-plan users."
                  },
                  {
                    q: "Edge functions not working",
                    a: "Ensure all three edge functions are deployed (ai-fashion-generate, generate-style-image, apply-watermark) and verify_jwt is properly configured in supabase/config.toml."
                  },
                ].map((item) => (
                  <div key={item.q} className="rounded-xl border border-border p-5">
                    <h4 className="font-serif font-semibold text-foreground text-sm">{item.q}</h4>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Support */}
            <section id="support">
              <h2 className="font-serif text-2xl font-bold text-foreground mb-4">Support</h2>
              <Card className="border-border">
                <CardContent className="p-6 space-y-4">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Thank you for purchasing AI Fashion Studio! If you need help with setup or have any questions:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-2">
                    <li>• <strong>Documentation:</strong> You're reading it! Check each section for detailed guidance.</li>
                    <li>• <strong>Support Email:</strong> Reach out to the author through the marketplace item page.</li>
                    <li>• <strong>Updates:</strong> All future updates are included with your purchase.</li>
                  </ul>
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground">
                      If you find this product helpful, please consider leaving a rating on the marketplace. It helps a lot! ⭐
                    </p>
                  </div>
                </CardContent>
              </Card>
            </section>

            {/* Back to top */}
            <div className="pt-8 flex justify-center">
              <Button variant="outline" size="sm" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="gap-2 rounded-xl">
                <ArrowUp className="h-4 w-4" /> Back to Top
              </Button>
            </div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Documentation;
