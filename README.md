# Peers Sports (`peerssports.com`)

Multi-sport tournament management, live scoring, crew marketplace, academy & venue booking, and real-time IPL-style player auction platform.

## Monorepo Layout
- `/backend` — Laravel 13 REST API (`/api/v1`), Sanctum auth, Spatie permissions, Razorpay payments, Laravel Reverb WebSockets, PDF certificates, CSV/Excel import/export.
- `/web` — Next.js App Router website (`Tailwind CSS v4`, `shadcn/ui`, `Google Sans Flex`, `GalaxyButton`, TanStack Query, Laravel Echo).
- `/mobile` — Expo (React Native, TypeScript) app sharing the same `/api/v1` and Reverb sockets.
- `/packages/api-client` — Shared TypeScript API types & client for Web and Mobile.
- `/docs` — `reference-notes.md`, `feature-parity.md`, `DECISIONS.md`, `ERD.md`.

## Quick Start (Local)
### 1. Backend (`/backend`)
```bash
cd backend
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
# In another terminal for real-time auctions & live scoring:
php artisan reverb:start
```

### 2. Website (`/web`)
```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

### 3. Mobile (`/mobile`)
```bash
cd mobile
npm install
npx expo start
```

### 4. Docker Compose
```bash
docker compose up -d
```

## Configuration & Branding
- **Site Config (Single Source of Truth):** Edit `web/lib/data/site.ts` (`SITE`) for brand name, domain, email, phone, WhatsApp, and social URLs.
- **Logo:** Replace `web/public/images/logo.png` (and `mobile/assets/logo.png`). The `<Logo />` component renders the image with a `.brand-gradient-text` wordmark fallback.
- **Razorpay Keys (Security):** Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` **only** in `backend/.env` (never in `SITE` or frontend files). Set `NEXT_PUBLIC_RAZORPAY_KEY_ID` in `web/.env.local` for Checkout JS.

## Production Deployment (`peerssports.com`)
- **Nginx:** Reverse-proxy `/` to Next.js (`:3000`), `/api` and `/sanctum` to Laravel PHP-FPM (`:8000`), and `/app` WebSockets to Reverb (`:8080`) with SSL (Let's Encrypt).
- **Processes (Supervisor):** Run `php artisan queue:work` (or Horizon), `php artisan reverb:start`, and `php artisan schedule:work`.
