# AI Fashion Studio

AI-powered fashion styling SaaS platform. Transform photos with virtual try-ons, outfit generation, background changes, and professional photoshoot effects.

---

## 🎮 Live Demo

Visit the live demo to explore the platform:

- **Demo Admin Panel**: Navigate to `/demo` to preview the full admin panel (read-only)
- **Demo Login**: Use the credentials below to explore the user dashboard

```
Email:    demo@aifashionstudio.com
Password: demo123456
```

> All actions in demo mode are disabled — it's a read-only preview for potential buyers.

---

## 🛠 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui + Framer Motion
- **Backend**: Supabase (Auth, Database, Edge Functions, Storage)
- **AI Engine**: Google Gemini 3 Pro Image (via API key)
- **Payments**: Stripe (optional, configured via Admin Panel)

---

## 🚀 Quick Start

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd ai-fashion-studio
npm install
npm run dev
```

### 2. Supabase Setup

This project requires a Supabase project. Set up the following:

#### Environment Variables

Create a `.env` file in the root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key
```

#### Database Migrations

Run all migrations from the `supabase/migrations/` folder:

```bash
npx supabase db push
```

This creates the following tables:
- `profiles` — User profiles (auto-created on signup)
- `user_roles` — RBAC roles (owner, admin, moderator, user)
- `plans` — Subscription plans (Free, Basic, Pro)
- `user_subscriptions` — User subscription tracking
- `generations` — AI generation history
- `clothing_styles` — AI style presets for all tools
- `admin_settings` — System configuration (API keys, Stripe, watermark)
- `promo_codes` — Promotional codes for credits/discounts
- `promo_code_redemptions` — Redemption tracking

#### Storage Buckets

Create a **public** bucket named `style-images` for AI-generated style previews.

#### Auth Configuration

- Email/password authentication is enabled by default
- The **first user to sign up** is automatically assigned the `owner` role
- All subsequent users receive the `user` role
- Owners can promote users to `admin` from the Admin Panel

### 3. Google Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Create an API key
3. In your app, navigate to **Admin → AI Settings**
4. Paste the API key and click **Save**
5. Click **Test Connection** to verify

> All 6 AI tools (Clothes Changer, Background Changer, Outfit Generator, Fashion Photoshoot, Image Generator, Object Remover) use Google Gemini 3 Pro Image.

### 4. Stripe (Optional)

To enable subscription payments:

1. Create a [Stripe account](https://stripe.com)
2. Get your API keys from **Developers → API Keys**
3. In your app, navigate to **Admin → Stripe Settings**
4. Paste your Publishable Key, Secret Key, and optionally Webhook Secret
5. Enable the toggle and click **Save**

> Stripe configuration is stored in the database and only accessible to backend functions.

---

## 🏗 Architecture

```
src/
├── components/          # Reusable UI components
│   ├── layout/          # Navbar, Footer, DashboardLayout, AdminLayout
│   ├── tools/           # ImageUploader, ComparisonSlider
│   └── ui/              # shadcn/ui components
├── contexts/            # AuthContext, DemoContext
├── hooks/               # Custom hooks (use-demo-guard, use-mobile)
├── lib/                 # Utilities (ai-generate, download, utils)
├── pages/
│   ├── admin/           # Admin panel pages
│   ├── tools/           # AI tool pages
│   └── ...              # Auth, Dashboard, Billing, etc.
└── integrations/
    └── supabase/        # Auto-generated client & types

supabase/
├── functions/           # Edge functions (AI generation, watermark, admin)
├── migrations/          # Database schema migrations
└── config.toml          # Supabase configuration
```

---

## 👑 Admin Panel

The admin panel (`/admin`) provides:

| Section | Description |
|---------|-------------|
| **Overview** | Dashboard with key metrics (users, generations, subscriptions) |
| **Users** | Manage users — promote, suspend, delete |
| **Promo Codes** | Create credit/discount promo codes with expiration |
| **Plans** | Create and manage subscription tiers |
| **Stripe Settings** | Configure payment processing (owner only) |
| **AI Settings** | Configure Google Gemini API key (owner only) |
| **Content** | Manage AI styles/presets for all tools |
| **Analytics** | Charts, tool usage breakdown, generation history |
| **Watermark** | Configure watermark for free-tier users (owner only) |

### Access Control

- **Owner**: Full access to all settings (first signup)
- **Admin**: Access to Users, Promo Codes, Content, Analytics
- **User**: No admin access

---

## 🎨 Customization

### Branding

Edit `src/index.css` to customize:
- Primary, accent, and secondary colors (HSL values)
- Typography (font families)
- Border radius, shadows, gradients

### Fonts

Update `index.html` to load custom Google Fonts and `tailwind.config.ts` to reference them.

### Logo

Replace the `<Sparkles>` icon in `Navbar.tsx` and `Login.tsx` with your own logo component or image.

---

## 🔒 Security

- **RLS Policies**: All tables have Row-Level Security enabled
- **RBAC**: Roles stored in a separate `user_roles` table (never on profiles)
- **API Keys**: Stored in `admin_settings` table, only accessible via Edge Functions
- **Security Definer**: `has_role()` function prevents recursive RLS issues
- **Edge Functions**: All AI generation runs server-side, never exposing API keys to clients

---

## 📦 Deployment

### Frontend

```bash
npm run build
```

Deploy the `dist/` folder to any static hosting (Vercel, Netlify, Cloudflare Pages).

### Backend

Edge functions deploy automatically with Supabase. No manual deployment needed.

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| AI tools not working | Check Admin → AI Settings for valid Gemini API key |
| 429 Rate Limit errors | Built-in retry with exponential backoff handles this automatically |
| "Daily quota exhausted" | Upgrade to Gemini paid tier or wait for reset |
| Users can't access admin | Only `owner` and `admin` roles can access `/admin` |
| Stripe not working | Verify keys start with `pk_` and `sk_` in Admin → Stripe Settings |
| Auth not working | Ensure Supabase Auth is configured with email provider |

---

## 📄 License

This is a commercial SaaS template. See LICENSE file for usage terms.
