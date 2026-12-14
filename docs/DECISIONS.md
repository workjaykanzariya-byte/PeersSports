# Architecture & Product Decisions — Peers Sports

1. **Local Development Database & Queue Driver:**
   - `docker-compose.yml` is provided for full containerized MySQL 8 + Redis + Reverb + Nginx + Mailpit deployment.
   - Because Docker is not installed in the current local environment, local verification and automated tests (`php artisan test`) will use Laravel's configured SQLite/MySQL driver and sync/database queue + Reverb local server, while keeping all migrations 100% compatible with MySQL 8.

2. **Browser Inspection Fallback:**
   - Chrome remote debugging (`DevToolsActivePort`) was not active on the host machine, so live reference research used web search & public metadata for `sporteveindia.com` and `app.sportinu.com`. All standard sports-tournament and IPL-style auction workflows from the master prompt are implemented cleanly.

3. **Razorpay Security Architecture:**
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` are strictly read from `backend/.env` via `config/services.php`.
   - Frontend (`SITE` in `/web/lib/data/site.ts`) contains zero secrets; it fetches the public `key_id` from `NEXT_PUBLIC_RAZORPAY_KEY_ID` or `/api/v1/payments/config`.
   - All payment amounts are computed server-side from category/slot fees in paise (`amount * 100`) to prevent client-side tampering.

4. **Design System Adaptation:**
   - `peers-global-design-system/` is wired into `/web/styles/globals.css` and `/web/public/fonts/`.
   - Legacy `fd-*` classes in `sections.css` are left as reference/utilities; all Peers Sports sections use clean `ps-*` classes and `GalaxyButton` with `SITE` + `app-link` helpers.

5. **Logo Handling:**
   - `Peers Sports Motion Logo.png` from the workspace root is copied to `/web/public/images/logo.png` and `/mobile/assets/logo.png`, with `<Logo />` gracefully rendering it alongside/or falling back to the `.brand-gradient-text` wordmark.
