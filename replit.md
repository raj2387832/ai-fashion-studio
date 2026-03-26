# AI Fashion Studio

## Overview
AI Fashion Studio is a React/TypeScript frontend application that lets users transform their wardrobe using AI. It uses Google Gemini AI to perform clothes changes, outfit generation, background replacement, fashion photoshoots, image generation, and object removal.

## Architecture
- **Frontend**: Vite + React 18 + TypeScript + Tailwind CSS + shadcn/ui
- **Auth & Database**: Supabase (hosted at obrkfzqlkkthseovmtww.supabase.co)
- **AI Processing**: Supabase Edge Functions (ai-fashion-generate, apply-watermark, generate-style-image, admin-manage-user) calling Google Gemini API
- **Routing**: React Router v6
- **State**: TanStack React Query + React Context

## Running the App
The app runs as a pure Vite dev server on port 5000. Start it with:
```
npm run dev
```

## Environment Variables
Set as Replit shared environment variables:
- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase anon/public key (safe to expose in frontend)
- `VITE_SUPABASE_PROJECT_ID` — Supabase project ID

## Key Pages
- `/` — Landing page
- `/login`, `/signup`, `/forgot-password`, `/reset-password` — Auth
- `/dashboard` — User dashboard (protected)
- `/tools/clothes-changer`, `/tools/outfit-generator`, etc. — AI tools (protected)
- `/admin/*` — Admin panel (admin/owner role required)
- `/pricing`, `/docs`, `/demo` — Public pages

## User Roles
- **owner** — First registered user, full access
- **admin** — Can manage users, plans, styles; promoted by owner
- **user** — Regular user with generation limits

## Supabase Edge Functions
Deployed on the hosted Supabase project (not run locally):
- `ai-fashion-generate` — Main AI image generation
- `apply-watermark` — Adds watermark for free-plan users
- `generate-style-image` — Generates style reference images
- `admin-manage-user` — Admin user management actions

## Replit Migration Notes
- Installed npm dependencies (`npm install`) to fix missing `vite` binary
- Set Supabase env vars as Replit shared env vars
- App is a static frontend — no server needed beyond Vite dev server
- Supabase handles all backend logic (auth, DB, edge functions) externally
