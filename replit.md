# AI Fashion Studio

## Overview
AI Fashion Studio is a React/TypeScript frontend application that lets users transform their wardrobe using AI. It uses Google Gemini AI to perform clothes changes, outfit generation, background replacement, fashion photoshoots, image generation, and object removal.

## Architecture
- **Frontend**: Vite + React 18 + TypeScript + Tailwind CSS + shadcn/ui (port 5000)
- **API Server**: Express.js handling AI generation (port 5001, proxied via Vite)
- **Auth & Database**: Supabase (hosted at obrkfzqlkkthseovmtww.supabase.co)
- **AI Processing**: Local Express server uses @google/genai SDK with Replit AI Integration (no API key needed)
- **AI Model**: gemini-2.5-flash-image for all image generation
- **Routing**: React Router v6
- **State**: TanStack React Query + React Context

## Running the App
```
npm run dev
```
This starts both the Express API server (port 5001) and Vite dev server (port 5000). Vite proxies `/api/*` requests to Express.

## API Server (server.js)
Handles AI-related, auth, and style management endpoints:
- `POST /api/admin-login` — Built-in admin login (hardcoded credentials, works without DB)
- `POST /api/admin-logout` — Built-in admin logout
- `GET /api/admin-session` — Validate built-in admin session token
- `POST /api/ai-fashion-generate` — Main AI image generation
- `POST /api/apply-watermark` — Watermark processing (pass-through)
- `POST /api/generate-style-image` — Style reference image generation
- `POST /api/save-api-key` — Save Gemini API key from admin panel
- `GET /api/api-key-status` — Check if API key is configured
- `GET /api/styles?tool_type=X` — Public endpoint: fetch active styles for a tool (used by ClothesChanger, HairstyleChanger)
- `GET /api/admin/styles` — Admin endpoint: fetch all styles (requires x-admin-token header)
- `POST /api/admin/styles` — Admin endpoint: create a new style
- `PUT /api/admin/styles/:id` — Admin endpoint: update a style
- `DELETE /api/admin/styles/:id` — Admin endpoint: delete a style

## AI Provider Priority
1. **Replit AI Integration** (auto-configured via `AI_INTEGRATIONS_GEMINI_API_KEY` + `AI_INTEGRATIONS_GEMINI_BASE_URL`) — no API key needed, billed to Replit credits
2. **Environment variable** (`GEMINI_API_KEY`)
3. **Manual key** saved via admin panel to `.gemini-key.json` (gitignored)

## Built-in Default Admin
A hardcoded admin account exists that works regardless of database state:
- **Email**: admin@aifashionstudio.com
- **Password**: thewordofworldisthewayofliVING123@#
- **Role**: owner (full access to all admin features)
- Credentials are defined in `server.js` (DEFAULT_ADMIN object)
- Login tries built-in admin first, then falls back to Supabase auth
- Session token stored in localStorage; validated server-side on page reload

## Environment Variables
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase anon/public key
- `VITE_SUPABASE_PROJECT_ID` — Supabase project ID
- `AI_INTEGRATIONS_GEMINI_API_KEY` — Replit-managed Gemini API key (auto-set)
- `AI_INTEGRATIONS_GEMINI_BASE_URL` — Replit-managed Gemini base URL (auto-set)
- `GEMINI_API_KEY` (optional) — Manual fallback, can also be set via admin panel

## Clothing Styles
- Styles are stored in the local PostgreSQL `clothing_styles` table (columns: id, name, category, image_url, prompt, is_active, tool_type, created_at, updated_at)
- Table auto-created by server.js on startup via `initDB()`
- 40 built-in default styles in `src/data/default-clothing-styles.ts` as fallback when DB is empty
- Categories: Casual, Formal, Streetwear, Athletic, Traditional, Anime, Ethnic, Outerwear
- Anime styles include: AOT Scout/Military, Death Note (Light/L), Naruto, Sasuke, Goku, Tanjiro, Gojo, Luffy, Deku, Loid Forger, Denji
- Defaults only apply when zero entries exist in DB; once admin adds any, DB is the sole source of truth
- ClothesChanger and HairstyleChanger fetch from `/api/styles?tool_type=X` with default fallback
- Admin manages styles via Content Management page at `/admin/content`

## Hairstyle Changer
- Uses the same `clothing_styles` table with `tool_type = "hairstyle-changer"`
- 39 built-in default hairstyles in `src/data/default-hairstyles.ts` as fallback when DB is empty
- Categories: Classic (Buzz Cut, Crew Cut, Pompadour, etc.), Modern (Quiff, Undercut, Fade, etc.), Trendy (Wolf Cut, Pixie, Bob, Braids, etc.), Anime (Eren, Mikasa, Levi, Light, L, Naruto, Goku, Gojo, Todoroki, etc.)
- AI-generated thumbnail images stored in `public/style-images/hair/`
- AI prompt emphasizes: preserve face, skin, body, clothing; ONLY change the hair
- Page: `src/pages/tools/HairstyleChanger.tsx`, route: `/tools/hairstyle-changer`
- Same DB-first fallback pattern as Clothes Changer

## Key Pages
- `/` — Landing page
- `/login`, `/signup`, `/forgot-password`, `/reset-password` — Auth
- `/dashboard` — User dashboard (protected)
- `/tools/clothes-changer`, `/tools/hairstyle-changer`, `/tools/outfit-generator`, etc. — AI tools (protected)
- `/admin/*` — Admin panel (admin/owner role required)
- `/admin/ai-settings` — Configure AI provider / view status
- `/pricing`, `/docs`, `/demo` — Public pages

## User Roles
- **owner** — First registered user, full access
- **admin** — Can manage users, plans, styles; promoted by owner
- **user** — Regular user with generation limits
