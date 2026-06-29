# Mini TikTok Shop

Mini TikTok Shop is a production-ready, full-stack social commerce web application inspired by TikTok and TikTok Shop. It features a responsive neon-dark themed interface where users can snap-scroll vertical media (video or photo) feed posts with linked products attached to them, browse a shop catalog with search, manage a persistent local cart, review user profiles with liked lists, and perform admin CRUD controls inside a protected dashboard.

## 🚀 Tech Stack

*   **Framework**: Next.js 15+ (App Router)
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS v4, shadcn/ui
*   **Backend & DB**: Supabase (PostgreSQL, Auth, Storage)
*   **Form Management**: React Hook Form
*   **Schema Validation**: Zod

---

## 🛠️ Features

### Public App UI
1.  **Vertical Scrolling Feed**: A viewport-snapped vertical content loop that detects when media is visible and automatically plays/pauses looping videos. Supports photo posts.
2.  **Double-Tap to Like**: Double tapping any media block displays a floating, scaling heart animation and triggers client-side optimistic UI likes count adjustments.
3.  **Floating Product Card Overlay**: Posts with linked products display a clean, glassmorphic floating product card with item specifications and a direct "Buy" cart trigger.
4.  **Real-Time Likes Sync**: Synchronizes the post likes count across all open client browsers instantly using Supabase Realtime channel subscriptions.
5.  **Post Details Page (`/posts/[id]`)**: Displays full media player panels beside descriptive tags and links.
6.  **Shop Catalog (`/products`)**: Displays a product listing grid, search bar, stock counters, and cart buttons.
7.  **Product Details Page (`/products/[id]`)**: Features layout splits, quantity adjusters, and cart checkout shortcuts.
8.  **Local Shopping Cart (`/cart`)**: Persistent cart storage in `localStorage` containing quantity modification triggers, item deletions, checkout subtotal summaries, and an elegant order confirmation modal.
9.  **User Profile Page (`/profile`)**: Displays user details and lists posts the browser liked in a 3-column grid thumbnail feed.

### Admin Dashboard (Protected Route `/admin`)
1.  **Dashboard Diagnostics Summary**: Shows cards for total posts, total products, sum of likes, low stock alerts, and recent uploads.
2.  **Post CRUD (`/admin/posts`)**: Publish, edit, and delete video/photo posts. Features local files thumbnail upload previews (intelligently rendering video elements for video uploads and image elements for photo uploads) and a product association dropdown.
3.  **Product CRUD (`/admin/products`)**: Add, edit, and delete store inventory items, upload product photos, and track pricing/stock counts.
4.  **Middleware Session Protection**: Blocks unauthenticated requests to `/admin` routes and redirects to `/login` with target path tracking.

---

## ⚙️ Initial Setup

### 1. Database & Storage Initialization
1.  Create a project on [Supabase](https://supabase.com/).
2.  Open the **SQL Editor** in your Supabase Dashboard and run the SQL migration script located in [supabase/migrations/migration.sql](file:///c:/xampp/htdocs/dummy_tiktok/supabase/migrations/migration.sql). This initializes:
    *   `products` and `posts` tables
    *   Row Level Security (RLS) policies
    *   `post-media` and `product-images` storage buckets
    *   Postgres Security Definer functions for safelike operations (`increment_likes` and `decrement_likes`).
3.  Under **Project Settings** > **API**, retrieve your project keys.

### 2. Environment Configurations
Rename `.env.local.example` in the root folder to `.env.local` and add your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-url.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Local Installation
Navigate to your workspace directory and install dependencies:
```bash
npm install
```

### 4. Running Locally
Start the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) inside your web browser.

---

## 💾 Relational Database Diagram

```
   ┌──────────────────────┐                  ┌──────────────────────┐
   │       products       │                  │        posts         │
   ├──────────────────────┤                  ├──────────────────────┤
   │ id (UUID, PK)        │◄─────────────────┤ id (UUID, PK)        │
   │ name (TEXT)          │  linked_product  │ caption (TEXT)       │
   │ description (TEXT)   │                  │ media_url (TEXT)     │
   │ price (NUMERIC)      │                  │ author (TEXT)        │
   │ stock (INTEGER)      │                  │ likes_count (INT)    │
   │ image_url (TEXT)     │                  │ linked_product_id    │
   │ created_at (TZ)      │                  │ created_at (TZ)      │
   └──────────────────────┘                  └──────────────────────┘
```

---

## ☁️ Deployment

This project is optimized and ready for zero-config Vercel deployment:
1.  Push your code to a GitHub repository.
2.  Import the repository inside Vercel.
3.  Configure Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in your Vercel Dashboard project settings.
4.  Click **Deploy**!
