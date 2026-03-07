

# AI Fashion Studio — Implementation Plan

## Overview
A full-featured AI Fashion Studio SaaS app built with React + Supabase + Stripe. Users upload photos, use AI to change clothing styles, generate outfits, and create fashion images.

---

## 1. Landing Page & Marketing Site
- **Hero section** with animated headline, product screenshots, and CTA button
- **Features showcase** — grid of AI tools with icons and descriptions
- **Pricing section** — 3-tier cards (Free, Basic, Pro) with feature comparisons
- **Testimonials** section with avatars and quotes
- **FAQ accordion** section
- **Footer** with links, social icons
- Dark/light mode toggle throughout

## 2. Authentication (Supabase Auth)
- Email/password signup & login with email verification
- Google OAuth sign-in
- Forgot password flow with reset page
- Profiles table for user details (name, avatar, preferences)
- Protected routes for dashboard and AI tools

## 3. User Dashboard
- **Credits/usage stats** — bar chart showing generations used vs. available
- **Generation history** — paginated grid with thumbnails, dates, tool used
- **Download** generated images directly
- **Profile management** — edit name, avatar, change password
- **API key management** — users can store their own AI provider keys (encrypted)

## 4. AI Fashion Tools

### 4a. AI Clothes Changer
- Drag-and-drop photo upload with image cropping
- Clothing type selector (t-shirt, hoodie, suit, dress, saree, sportswear)
- AI processes the image via edge function → Lovable AI Gateway
- Before/after comparison slider
- Download high-res result

### 4b. AI Outfit Generator
- Upload photo, AI generates multiple outfit variations
- Gallery view of results with download options

### 4c. Background Changer
- Upload photo + pick preset backgrounds (studio, street, beach, luxury)
- AI replaces background, preview and download

### 4d. AI Fashion Photoshoot
- Upload photo, AI enhances into professional model-style images
- Lighting and pose enhancement

## 5. Subscription System (Stripe)
- Three plans: Free (5 gens/month), Basic (50 gens/month), Pro (500 gens/month)
- Stripe Checkout for subscriptions
- Webhook handling for subscription events
- Usage tracking — generations counted per billing period
- Upgrade/downgrade with proration
- Plans stored in Supabase, editable by admin

## 6. Admin Panel (/admin)
- **Role-based access** via separate user_roles table
- **User management** — searchable, paginated user table; suspend/delete users
- **Plan management** — create/edit subscription plans and limits
- **AI settings** — configure default AI provider, manage global API keys
- **Content management** — add/remove clothing styles and categories
- **Analytics dashboard** — total users, revenue, generation stats with charts
- **Admin management** — create/remove admin users

## 7. Database Schema (Supabase)
- `profiles` — user details linked to auth.users
- `user_roles` — role-based access (admin, user)
- `plans` — subscription plan definitions
- `user_subscriptions` — active subscription tracking
- `generations` — history of AI generations (tool, input, output, timestamp)
- `clothing_styles` — admin-managed clothing options
- `categories` — clothing categories
- `api_keys` — user-stored AI provider keys (encrypted)
- Storage buckets for uploaded photos and generated images

## 8. Edge Functions
- `ai-fashion` — routes AI requests to Lovable AI Gateway with appropriate prompts
- `stripe-webhook` — handles Stripe subscription events
- `stripe-checkout` — creates checkout sessions

## 9. Design & UX
- Fashion-inspired color palette (warm neutrals + accent colors)
- Dark/light mode
- Fully responsive (mobile, tablet, desktop)
- Loading states and progress indicators for AI generation
- Toast notifications for actions and errors
- Clean, minimalist UI with shadcn/ui components

