# MASTER PROMPT — Build "Peers Sports" (structural clone of sporteveindia.com, re-skinned with the Peers Global design system + Razorpay)

You are a senior full-stack engineer and UI designer. Build a complete, production-quality website called **Peers Sports**. It must replicate the **structure, page flow, features, layout patterns and user experience** of https://sporteveindia.com/ (a sports tournament-management platform), but with **our own brand, our own design system, our own copy, our own contact/social details, and Razorpay payments**. Domain: **peerssports.com**. Backend: **Laravel**. We will also ship a **mobile app** on the same backend. Scope = **100% of the functionality of sporteveindia.com PLUS a full player-auction platform modelled on https://app.sportinu.com/** (see §14). Work autonomously, in phases, and verify each phase in the browser before moving on.

---

## 0. READ THIS FIRST — what "copy" means here

DO replicate:
- Site map, navigation, page order, section order, layout patterns, component types, user flows, feature set.
- Terms & Conditions and Privacy Policy structure/clauses from https://sporteveindia.com/, adapted for **Peers Sports** (`peerssports.com`) with our contact details, domain, and Razorpay payment/refund terms.

DO NOT replicate (replace with our own):
- Brand name, logo, wordmark, favicon, taglines, headlines, body copy (rewrite all marketing/UI copy in original words, same meaning/intent), screenshots, photos, illustrations, app-store badges' real IDs, WhatsApp number, emails, phone numbers, addresses, social handles, organizer names/data, stats, "Built in India" footer line, and any third-party payment credentials.

Everything that was "theirs" becomes **Peers Sports**'s own branding, copy, and configuration (see §8).

---

## 1. Inputs you have

The folder `peers-global-design-system/` (from `peers-global-design-system.zip` — extract it into the project root first) contains:
- `DESIGN-SYSTEM.md` — brand rules. **Read it fully before writing any UI.**
- `css/globals.css` — Tailwind v4 theme tokens, `@font-face` for Google Sans Flex, gradients, `.brand-btn-primary`, `.brand-gradient-text`, CSS variables.
- `css/sections.css` — section-level styles (hero scrim, dark cards, carousels, animations). It was written for another homepage (class prefixes like `fd-hero`, `fd-pathway-cards`, `fd-meet-your-mentors`). **Treat it as a pattern/animation reference library**, reuse what fits, and create new `ps-*` section classes for Peers Sports sections instead of forcing mentor/pathway markup onto them. Remove or ignore classes you don't use. Remove any "Mindvalley"/"Peers Global" comments or copy from what you ship.
- `components/galaxy-button.tsx` — our signature pill CTA (`GalaxyButton`, variants: primary, secondary, transparent, transparent-light, gradient, white-gradient, gradient-white; sizes sm/default/md/lg/small). **It imports project-specific modules** (`@/lib/utils/app-link`, `@/lib/data/site`, `cn`). Create those modules in our project (a `SITE` config + simple `app-link` helpers that return our store/WhatsApp URLs) or strip those imports; the component's visual output must stay unchanged.
- `fonts/google-sans-flex-latin.woff2` and `fonts/google-sans-flex-latin-ext.woff2` — copy into `public/fonts/`.

### Design system rules (non-negotiable)
- Font: `'Google Sans Flex', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` everywhere. Antialiased.
- Colors: Brand Blue `#1D4ED8`, Brand Crimson `#E11D48`, Sky `#2563EB`, Purple mid-stop `#7C3AED`/`#6366F1`, Gold accent `#D4AF37`, Ink `#0F172A`, Light surface `#F8FAFC`/`#F6F8FC`, Dark hero canvas `#050B17`/`#040F24`, Border `#E2E8F0`/`#DDE3EE`, Muted text `#64748B` (light bg) and `#CBD5E1`/`#94A3B8` (dark bg).
- Gradients: Primary `linear-gradient(135deg,#1D4ED8,#E11D48)`; hover `#1E40AF→#BE123C`; gradient text `.brand-gradient-text` on light bg, `from-[#38BDF8] via-[#818CF8] to-[#FB7185]` on dark `#050B17` heroes; 3-stop `#1D4ED8,#6366F1,#E11D48` for numbers/highlights.
- Buttons: pill (`rounded-full`), gradient primary, subtle lift on hover. Use `GalaxyButton` for every CTA.
- Cards: white, `rounded-2xl`, `border-[#DDE3EE]`, `shadow-sm`, gradient 1px border on hover.
- Inputs: `h-12 rounded-xl border-[#8190A7] bg-white text-sm text-[#0F172A] focus:ring-2 focus:ring-[#1D4ED8]`.
- Do not introduce new colors, fonts or button styles. If something is missing (e.g. badges, tabs, tables), derive it from these tokens.

---

## 2. Tech stack (API-first: ONE Laravel backend serves the website AND the mobile app)

**Backend — Laravel (latest stable, PHP 8.3+)**
- Laravel REST API, versioned under `/api/v1`, JSON resources, form requests for validation, API docs via Scribe or OpenAPI (`/docs`).
- Auth: **Laravel Sanctum** (SPA cookie auth for the website, personal access tokens for the mobile app). Email+password and phone/email OTP. Roles & permissions with `spatie/laravel-permission`.
- DB: MySQL 8 (migrations, seeders, factories — seed realistic fictional demo data). Redis for cache, queues and rate limiting.
- **Real-time: Laravel Reverb (WebSockets) + Laravel Echo** for live auctions, live scores and overlays. Queues via Horizon. Scheduler for reminders/auction start.
- Storage: Laravel filesystem (local in dev, S3-compatible in prod) for uploads: logos, player photos, certificates, tournament banners.
- Notifications: mail + database + push (FCM) channels. Certificates: PDF generation (dompdf/Browsershot). Excel/CSV import-export via `maatwebsite/excel` (player import, results export).
- **Payments — Razorpay:**
  - Integrate **Razorpay** (`razorpay/razorpay` PHP SDK or signed REST API) for tournament registration fees and venue booking fees.
  - **SECURITY RULE (NON-NEGOTIABLE):** Store `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` **strictly in `backend/.env`** (never committed to git; put empty placeholders in `.env.example`). Never hardcode `RAZORPAY_KEY_SECRET` or `RAZORPAY_WEBHOOK_SECRET` in frontend code, `SITE`, or repository files.
  - Implement server-side order creation (`POST /api/v1/payments/razorpay/order`), cryptographic signature verification (`POST /api/v1/payments/razorpay/verify`), and idempotent webhook handling (`POST /api/v1/webhooks/razorpay` verified via `X-Razorpay-Signature` and `RAZORPAY_WEBHOOK_SECRET`).
  - Persist all transactions in a `payments` table (`payable_type`, `payable_id`, `razorpay_order_id`, `razorpay_payment_id`, `amount_paise`, `currency`, `status`, `receipt`, `payload`).
- Testing: Pest/PHPUnit feature tests for every API group (including Razorpay order creation, valid/invalid signature verification, and webhook verification with mocked Razorpay responses); `php artisan test` must pass.

**Website — Next.js (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui + `tw-animate-css` + `lucide-react`** (matches the imports in the design system files). It is a pure client of the Laravel API (SSR/ISR for public SEO pages: home, tournaments, tournament detail, organisations, auctions, help). Use TanStack Query, zod + react-hook-form, Razorpay Checkout JS (`https://checkout.razorpay.com/v1/checkout.js`) for paid registrations/bookings, and Laravel Echo for sockets. No business logic duplicated in the frontend.

**Mobile app — React Native (Expo, TypeScript)** consuming the same `/api/v1`, Sanctum tokens, Echo/Reverb sockets, FCM push, and Razorpay checkout (native SDK or secure checkout flow). Same brand (see §13). Generate a shared TypeScript API client/types package from the OpenAPI spec so web and app stay in sync.

**Repo layout:** monorepo — `/backend` (Laravel), `/web` (Next.js), `/mobile` (Expo), `/packages/api-client`, `/docs`. Provide `docker-compose.yml` (php-fpm, nginx, mysql, redis, reverb, mailpit) and a root `README.md` with one-command setup.

**Quality:** responsive (360/768/1280/1536), accessible (WCAG AA), SEO metadata + OpenGraph, `next/image`, Lighthouse ≥ 90 on the homepage.

---

## 3. Reference research step (do this before coding)

Use your browser to open https://sporteveindia.com/ (and https://app.sportinu.com/ for the auction module, §14) and walk through **every** route listed in §4, on desktop and mobile widths. Some pages (e.g. `/tournaments/`, organizer pages, tournament detail pages, marketplace, auctions, help) load content dynamically; capture the **layout, filters, card fields, empty/loading states and flows** you actually see. Also capture the Terms & Conditions and Privacy Policy structure from https://sporteveindia.com/ so we can adapt them for Peers Sports. Write your findings to `docs/reference-notes.md` (structure only — **do not save or reuse their images, logos, copy or code**). Where something is not visible, make a sensible decision and note it.

---

## 4. Site map (replicate this structure)

Global header (sticky): Logo · **Tournaments** · **How it works** (anchor to home section) · **Features** · **Join Crew** · **Create tournament** (primary CTA) · **Sign in** · **Talk to us** (opens our WhatsApp link from `SITE.whatsapp`). Collapses into a mobile drawer menu.

| Route | Page |
|---|---|
| `/` | Home (see §5) |
| `/tournaments` | Tournaments & auctions listing (live / upcoming / recent) |
| `/tournaments/[slug]` | Public tournament page (details, categories, fees, registration + Razorpay checkout, draws/results tabs, organizer card) |
| `/features` | Features page |
| `/marketplace` | Crew marketplace (scorers, umpires/referees, commentators, streamers) |
| `/marketplace/join` | Join Crew application form |
| `/publish` | Browse organisations |
| `/publish/tournament` | Create tournament (multi-step wizard, auth-gated) |
| `/c/[slug]` | Organisation/community page (members, tournaments, about) |
| `/auctions` | Player auctions listing + `/auctions/[slug]` detail |
| `/demo` | Book a demo form |
| `/download` | Download the app page (placeholder store badges) |
| `/help` | Help centre / FAQ (accordion, search) |
| `/about` | About Peers Sports |
| `/contact` | Contact form |
| `/privacy`, `/terms` | Legal pages (adapted from sporteveindia.com for Peers Sports, with `SITE` contact info & Razorpay payment/refund terms) |
| `/sign-in`, `/sign-up` | Auth pages |
| `/dashboard` | Organizer dashboard: my tournaments, registrations received, Razorpay payment status & transaction logs |
| `*` | Branded 404 |

---

## 5. Homepage — sections in this exact order

1. **Hero** (dark `#050B17` canvas, scrim, gradient headline accents): headline about tournament software for every sport; short sub-copy; sport chips (Cricket, Badminton, Football, Tennis, Pickleball, Table Tennis, Squash, Kabaddi, Padel, Carrom); product visual (build a clean UI mock of a tournament bracket/draw in code or SVG — do not use their screenshot); CTAs: **Create a Tournament** (`GalaxyButton` gradient) and **See how it works** (transparent-light, anchors to section 2).
2. **How it works** (`id="features"`): 7 expandable/tabbed capabilities with matching visuals — Publish & registrations · Smart draws & scheduling · Live scoring (in app) · Court overlays/streaming · Results & standings · Digital certificates · Player auctions. The first one shows categories, entry fees, individual/doubles/team sign-up and instant online payment via Razorpay on the event page.
3. **Organizers on Peers Sports:** three sample organizer cards grouped by sport, each linking to `/c/[slug]`, plus a "Browse organisations" link to `/publish`. Use our invented sample orgs (§8).
4. **Peers Sports Crew:** pitch for freelance scorers, umpires/referees, commentators, streamers; buttons: Join → `/marketplace/join`, How it works → `/marketplace`.
5. **Activity stats:** three animated counters (tournaments created, matches scored, play sessions) in the 3-stop gradient; count up on scroll into view; values from mock data / API route.
6. **Closing CTA band** (dark): contact on WhatsApp (`SITE.whatsapp`), **Schedule a 20-min demo** → `/demo`, Google Play + App Store badges (placeholder links).
7. **Footer:** brand blurb · Product (Create tournament, Features, Book a demo, Download the app, Join Peers Sports Crew, Help) · Company (About, Contact, Privacy Policy, Terms of Service) · Get the app (store badges) · Social links (Facebook, YouTube, LinkedIn, Instagram from `SITE.social`) · WhatsApp link · `© 2026 Peers Sports`. No "Built in India" line unless we choose to add our own tagline.

---

## 6. Page-level requirements

**Tournaments (`/tournaments`)**: heading + subtitle; tabs/filters for status (Live, Upcoming, Recent), sport, city, format, and a "tournaments / auctions" toggle; search; sort (date, popularity); card = cover image, sport badge, name, organizer, dates, venue/city, categories count, fee range, status pill, register CTA; pagination or "load more"; skeleton loaders; empty state.

**Tournament detail**: hero with cover + key facts, tabs (Overview · Categories & fees · Draws · Schedule · Results · Rules), sticky Register card, share button, organizer block, map/venue text.

**Registration flow (Razorpay)**: choose category → individual/doubles/team details → if fee > 0, backend creates a Razorpay Order (`INR` in paise) → frontend launches Razorpay Checkout modal → on payment completion, backend verifies `razorpay_signature` and marks registration `confirmed` + `paid` (webhook also reconciles asynchronously) → if fee == 0, confirm immediately → participant receives confirmation & receipt; organizer views registrations and Razorpay payment status/IDs in `/dashboard`.

**Create tournament wizard** (auth-gated): Basics → Categories & fees → Registration settings (deadline, participant limits, entry fees) → Venue/schedule → Preview → Publish. Draft autosave, validation, review step.

**Features page**: tagline for clubs/academies/associations; numbered 7-step list; one product visual; four feature groups with card grids — Publish & registrations (organisation pages, tournament pages, registrations, Razorpay online payments) · Draws & schedule (categories & player import, draws & fixtures, scheduling) · Live scoring & match day (multi-sport scoring, standings & results, digital certificates, overlays & projector displays) · Communities & engagement (communities, play sessions, leagues & challenges, news & trivia); Player auctions block with "Open auctions →"; footer.

**Marketplace / Join Crew**: role filter, crew cards, join form (role, sports, city, experience, rate, availability, contact).

**Auctions**: full auction platform — see §14. Auction bidding uses virtual purse/points only; any paid player registration fee uses Razorpay checkout.

**Help**: searchable accordion FAQ in categories. **Demo/Contact**: validated forms that store submissions in the Laravel DB (visible in the admin panel) and show a success state.

**Legal (`/terms`, `/privacy`)**: Adapt the structure and standard clauses from `sporteveindia.com` for **Peers Sports** (`peerssports.com`), using `SITE.email`, `SITE.phone`, `SITE.address` (flag `TODO_ADDRESS` clearly for final review), and Razorpay payment/cancellation/refund terms.

---

## 7. Interaction, motion & polish
- Scroll-reveal animations, hover lift on cards/buttons, gradient border on card hover, smooth anchor scroll (header offset is already set in `globals.css`), carousel/track animations adapted from `sections.css` where useful, respect `prefers-reduced-motion`.
- Loading skeletons, toasts for form results, form validation with inline errors (zod + react-hook-form).
- Light theme by default; dark hero/CTA bands use the dark canvas tokens.

---

## 8. Brand & Configuration (`SITE` — single source of truth)

Create `/web/lib/data/site.ts` exporting `SITE` (public, non-secret config ONLY):
```ts
export const SITE = {
  name: "Peers Sports",
  tagline: "TODO_TAGLINE",
  domain: "peerssports.com",
  email: "hello@peerssports.com", // placeholder mailbox
  phone: "+00 00000 00000",
  whatsapp:
    "https://api.whatsapp.com/send/?phone=919316120831&text=Hello+Peers+Global%2C+I+would+like+to+know+more+about+membership+and+collaboration.&type=phone_number&app_absent=0",
  address: "TODO_ADDRESS",
  social: {
    facebook: "https://www.facebook.com/PeersGlobalCommunity/",
    youtube: "https://www.youtube.com/@PeersGlobalTV",
    linkedin: "https://www.linkedin.com/company/peersglobal/posts/?feedView=all",
    instagram: "https://www.instagram.com/peersglobal/?hl=en",
  },
  stores: { googlePlay: "#", appStore: "#" },
  payment: {
    provider: "razorpay",
    currency: "INR",
    // Public Razorpay Key ID comes from process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID or backend /api/v1/payments/config.
    // NEVER put RAZORPAY_KEY_SECRET or RAZORPAY_WEBHOOK_SECRET in frontend code!
  },
} as const;
```
- **Logo:** Build a single `<Logo />` component that renders our logo image (if provided in `/public/images/logo.png`) or falls back to a clean **"Peers Sports"** wordmark using `.brand-gradient-text`, so the logo can be swapped in one place. Add a matching favicon.
- **Images:** Generate original CSS/SVG illustrations or use neutral placeholder images (clearly named `/public/placeholders/*`). **Never hotlink or download images from sporteveindia.com.**
- **Seed data (Laravel seeders):** Invent ~12 tournaments across the 10 sports, 3–6 organisations, ~10 crew profiles, 3 auctions, ~15 FAQs. Use Indian cities/currency (₹) as realistic sample data, with obviously fictional names.

---

## 9. Project structure (suggested)
```
/backend                  Laravel: app/Models, Http/Controllers/Api/V1, Resources, Policies, Events, Jobs, Services/Auction, Services/Payment, database/migrations+seeders, tests
/web                      Next.js
  /app/(site)/...         routes above
  /components/ui          shadcn primitives
  /components/site        Header, Footer, Logo, SectionHeading, StatCounter...
  /components/sections    home + features sections (ps-* classes)
  /components/galaxy-button.tsx
  /lib/api  /lib/echo  /lib/utils  /lib/data/site.ts
  /public/fonts  /public/placeholders  /public/images
  /styles/globals.css  /styles/sections.css   (from the design system, cleaned)
/mobile                   Expo app
/packages/api-client      generated TS client + types
/docs                     reference-notes.md, DECISIONS.md, openapi.json, ERD
```

---

## 10. Execution plan (follow in order; stop and self-verify at each gate)

1. **Monorepo + infra:** scaffold Laravel, Next.js, Expo, docker-compose; extract `peers-global-design-system.zip`; wire fonts/CSS/`GalaxyButton`; create `SITE` + `Logo`; configure `.env.example` with Razorpay env var names (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`). Gate: a test page renders the font, gradient text, all button variants, cards and inputs correctly; `docker compose up` boots everything.
2. **Reference research** (§3) of BOTH reference sites → `docs/reference-notes.md` and `docs/feature-parity.md` (§12).
3. **Database design:** ERD + migrations + seeders for all modules (§12–§14, including `payments` table). Auth, roles, policies.
4. **Core API + Razorpay** (organisations, tournaments, categories, registrations + Razorpay order/verify/webhook, draws, fixtures, scheduling, scoring, results, certificates) with Pest/PHPUnit tests.
5. **Auction module API + real-time** (§14) with tests, including concurrency tests for simultaneous bids.
6. **Website shell + homepage** (§5), then all other pages (§4, §6) wired to the API and Razorpay Checkout.
7. **Website auction experience** (§14) incl. live auction room and broadcast overlay.
8. **Mobile app** (§13) for the same features, prioritising scoring, Razorpay registration, and auction bidding.
9. **QA pass:** run everything; click every link, complete every form, test a Razorpay test-mode registration checkout + webhook, and run an end-to-end auction with 3 browser tabs as 3 team owners; responsive checks; Lighthouse; `php artisan test`, `tsc`, lint, builds; zero console errors.
10. **Brand & security audit:** search the whole repo for "sporteve", "SportEve", "sportinu", "SportsInU", "Mindvalley", "Peers Global" (except where referencing the design system or `SITE` social/WhatsApp links), and any external URLs to either reference site — there must be zero. Also verify zero Razorpay secrets (`RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or live `rzp_live_` keys) are committed anywhere in git-tracked files.

---

## 11. Definition of done
- All routes in §4 exist, load, and link correctly; no dead links.
- Visual language matches the design system exactly (fonts, colors, gradients, buttons, cards, inputs) — no stray off-brand styles.
- Structure and flows mirror the reference site; every piece of marketing copy, image and seed data is original or configured via `SITE`.
- Paid registrations and venue bookings work end-to-end via **Razorpay** (order creation, checkout, signature verification, webhook reconciliation).
- `php artisan test` passes; web `npm run build` passes with zero type/lint errors; mobile app builds and runs in Expo; responsive at 360/768/1280/1536.
- Every item in `docs/feature-parity.md` (§12) is implemented and ticked, or explicitly listed as "not possible to verify" with the reason.
- A complete live auction can be run end-to-end (§14) on web and mobile.
- `README.md` explains setup, env vars (including Razorpay keys in `.env`), where to change `SITE`, where to swap the logo, queue/Reverb/scheduler processes, and deployment notes for `peerssports.com` (nginx, SSL, supervisor/Horizon).

---

## 12. Full feature parity with sporteveindia.com (non-negotiable)

Create `docs/feature-parity.md` as a checklist and build ALL of these (as web + API, and in the app where it makes sense):

1. **Organisation pages** (public profile, members count, tournaments, follow/join).
2. **Tournament publishing:** public tournament page, categories, entry fees, individual / doubles / team sign-up, organizer settings, share links.
3. **Registrations with Razorpay:** entry-fee checkout via Razorpay, cryptographic verification + webhook reconciliation, payment receipts, refund/status tracking, organizer registration queue, registration export.
4. **Categories & player import:** CSV/Excel import of players/teams.
5. **Smart draws & scheduling:** knockout, round-robin, group+knockout (and seeding); fixture generation; court/slot scheduling with **conflict checks** (same player/court/time); reschedule.
6. **Live scoring (in app):** multi-sport scoring engines (cricket, badminton, football, tennis, pickleball, table tennis, squash, kabaddi, padel, carrom) with live updates pushed to web via sockets; scorer role; undo/correction log.
7. **Court overlays / streaming:** per-court overlay URL (transparent-background page for OBS/streaming), plus projector/scoreboard display pages.
8. **Results & standings:** live standings tables, brackets, match results, public result pages.
9. **Digital certificates:** templates with Peers Sports branding, PDF generation, per-participant download/share, bulk generate.
10. **Player auctions** — see §14.
11. **Crew marketplace:** scorers, umpires/referees, commentators, streamers — profiles, join application with admin approval, browse/filter, hire/booking request by organizers.
12. **Communities & engagement:** communities, play sessions (create/join), leagues & challenges, news, trivia.
13. **Demo booking, contact, help centre, download page, legal pages (adapted Terms & Privacy), stats counters.**
14. **Auth:** sign in / sign up / forgot password, profile, my registrations, my tournaments.
15. **Admin panel** (Filament or Nova-style, at `/admin`): users, organisations, tournaments, payments/transactions, crew approvals, auctions, content (news, trivia, FAQs), demo/contact inbox, site settings.

Also include the extra scope that app.sportinu.com advertises: **tournaments, player registrations, auctions, live scores, academy activities and venue bookings**. Implement basic versions of **Academy** (batches, coaches, members, attendance) and **Venue booking** (venues, courts, slots, booking requests with Razorpay checkout) so nothing from either reference is missing.

---

## 13. Mobile app (Expo / React Native)

- Same Laravel API and brand (colors, gradients, Google Sans Flex bundled via `expo-font`, pill gradient buttons matching `GalaxyButton`, rounded-2xl cards, h-12 rounded-xl inputs). Build a small RN equivalent of `GalaxyButton`.
- Roles in one app: Player/Participant, Organizer, Scorer/Crew, Team Owner (auction), Viewer.
- Must-have screens: onboarding, sign in/OTP, home feed, tournaments list/detail, register + Razorpay checkout, my registrations, organizer tournament manager, **live scoring** (one-hand friendly, offline-tolerant with queued sync), live scores, standings, certificates (view/share), crew marketplace, play sessions, **auction room as team owner/auctioneer/viewer**, notifications (FCM), profile.
- Deep links from `peerssports.com/...` URLs open the matching app screens (universal/app links). Store badges on the website point to placeholder URLs from `SITE.stores`.
- App name "Peers Sports", bundle id placeholder `com.peerssports.app`.

---

## 14. Player Auction platform (modelled on app.sportinu.com)

**Reference step:** open https://app.sportinu.com/ in your browser (it is a JS web app, so sign up/log in with a test account if needed and explore every screen on desktop and mobile). Document its screens, roles, auction flow and settings in `docs/reference-notes.md`. Replicate the **functionality and flow**, not its branding, copy, images or code. If any part is behind something you can't access, implement the standard industry-style player-auction behaviour described below and note it in `docs/DECISIONS.md`.

### Roles
Super admin · Auction organizer/admin · Auctioneer (runs the live room) · Team owner/manager (bids for a team) · Player (registers, sees status) · Viewer (public watch page).

### Setup (organizer)
- Create auction: name, sport, logo/banner, date/time, venue, visibility (public/private with code), linked tournament (optional).
- **Rules & settings:** team purse (virtual points/currency), base price per category, bid increment slabs (e.g. +1k until 10k, then +5k…), min/max squad size, max foreign/overseas or category caps, retention/RTM-style optional rules, bid timer (seconds, reset on new bid), player order (sequential / random / by category / manual pick), unsold handling and **re-auction rounds**.
- **Teams:** create teams (name, logo, color, owner users, starting purse); invite owners by link/phone/email.
- **Players:** open **player registration form** (public link + QR; fields configurable: name, photo, role/position, age, city, batting/bowling style or equivalent per sport, base-price category, stats, optional proof upload), organizer approval queue, bulk CSV/Excel import, edit, categories/sets (e.g. Marquee, Set A/B/C, Emerging), per-player base price override, retained/pre-assigned players.
- Preview/dry-run mode and ability to reset.

### Live auction room (real-time via Reverb)
- **Auctioneer console:** current player card (photo, stats, base price), Start/Next/Skip/Pause/Resume, set/adjust current bid, **Sold / Unsold**, undo last bid, override sold-to-team, manual-bid on behalf of a team, change player order, end auction, timer controls.
- **Team owner screen:** live player card, current bid + leading team, big **Bid** button (disabled if purse insufficient, squad full, or rule violated — show the reason), remaining purse, squad list with slots left, max-bid-possible calculation, watchlist/shortlist, bid history.
- **Viewer / public live page:** current player, bid ticker, teams with purse and squad counts, recent sold list, "up next", unsold pool.
- **Broadcast overlay & projector view:** transparent-background OBS-friendly page (player card, current bid, sold animation with team logo) and a fullscreen big-screen display page; sound/animation on SOLD with `prefers-reduced-motion` respected.
- **Concurrency & integrity (backend):** all bids go through one server-side service using DB transactions + row locking or Redis atomic locks; validate purse, increments, squad limits, timer expiry and auction state server-side; reject stale bids; idempotency keys; every bid and action stored in an immutable audit log; broadcast events after commit. Auto-reconnect on socket drop and state resync from the server.
- Support 20+ teams and 1000+ players without lag.

### After the auction
- Results: team-wise squads, spend, remaining purse, sold/unsold lists, highest buys, category stats; export to PDF/Excel/CSV; shareable public result page and social share image generated server-side.
- One-click **import auctioned squads into the linked tournament** as teams/rosters.
- Notifications to players/owners (registered, approved, auction starting, sold to team).
- Auction history/archive page and the public **Auctions listing** (`/auctions`: Live now · Upcoming · Completed) with search/filter by sport.

### Auction data model (minimum)
`auctions, auction_settings, auction_teams, team_owners, auction_players, player_categories (sets), registrations, bids, sales, auction_events (audit log), retained_players`.

### Payments rule
Live auction bids use **virtual purse only**. Any paid **player registration fee** uses the **Razorpay** checkout flow from §6.

---

## 15. Final instructions

- Where the two reference sites differ, keep the union of features, with **Peers Sports** branding and the design system applied consistently across web and app.
- Never copy any marketing text, image, logo, code or seed data from either reference site; rewrite and recreate everything (except adapting the Terms & Conditions / Privacy Policy structure with Peers Sports's own details).
- Keep a running `docs/DECISIONS.md` for every assumption you make.
- At the end, output a summary: what was built, how to run it, what remains (if anything), and the list of placeholders the owner must replace (`TODO_TAGLINE`, `TODO_ADDRESS`, `hello@peerssports.com`, `phone`, store links, and `.env` Razorpay keys).

Begin with step 1 now. Post a brief plan, then execute without waiting for approval unless something is blocked.
