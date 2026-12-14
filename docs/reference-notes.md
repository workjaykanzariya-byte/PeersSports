# Reference Research Notes — Peers Sports

> **Scope:** Structural, functional, and UX notes only. No images, logos, copy, or source code from reference sites are reused.

---

## 1. Reference A: `sporteveindia.com` (Tournament Management & Crew Platform)

### Navigation & Global Chrome
- **Sticky Header:** Brand logo, **Tournaments**, **How it works** (`/#features`), **Features** (`/features`), **Join Crew** (`/marketplace`), **Create tournament** (primary CTA → `/publish/tournament`), **Sign in** (`/sign-in`), **Talk to us** (WhatsApp link). Collapses to a mobile drawer on `< lg`.
- **Footer:** Brand blurb · Product links (Create tournament, Features, Book a demo, Download the app, Join Crew, Help) · Company links (About, Contact, Privacy Policy, Terms of Service) · Get the app (Google Play & App Store badges) · Social links + WhatsApp · Copyright.

### Homepage Section Order
1. **Hero (Dark Canvas):** Headline on multi-sport tournament software, short subtitle, 10 sport chips (Cricket, Badminton, Football, Tennis, Pickleball, Table Tennis, Squash, Kabaddi, Padel, Carrom), interactive/clean tournament bracket visual, primary CTA (**Create a Tournament**) + secondary CTA (**See how it works**).
2. **How It Works (`#features`):** 7-step capability switcher (tabbed/expandable) with matching visual previews:
   - Publish & registrations (categories, entry fees, individual/doubles/team sign-up, instant Razorpay checkout)
   - Smart draws & scheduling (knockout, round-robin, group+knockout, conflict detection)
   - Live scoring (in-app multi-sport scoring)
   - Court overlays & streaming (transparent OBS overlay URLs, projector view)
   - Results & standings (live tables, brackets, match history)
   - Digital certificates (verifiable PDF certificates)
   - Player auctions (franchise-style bidding)
3. **Organizers Showcase:** 3 sample organizer cards grouped by sport, linking to `/c/[slug]`, plus **Browse organisations** → `/publish`.
4. **Crew Marketplace Pitch:** Pitch for freelance scorers, umpires/referees, commentators, and live-streamers; privacy-first booking flow (contact stays hidden until accepted); CTAs → `/marketplace/join` and `/marketplace`.
5. **Activity Stats:** 3 animated scroll-triggered counters (Tournaments Created, Matches Scored, Play Sessions).
6. **Closing CTA Band (Dark):** WhatsApp contact CTA, **Schedule a 20-min demo** → `/demo`, App Store & Google Play badges.
7. **Footer.**

### Key Routes & Page Patterns
- `/tournaments`: Search bar, status tabs (`Live`, `Upcoming`, `Recent`), sport/city/format filters, `Tournaments / Auctions` toggle, sort selector, responsive card grid (cover, sport badge, title, organizer, dates, city, categories count, fee range, status pill, Register CTA), pagination, skeletons, empty state.
- `/tournaments/[slug]`: Hero with cover + key facts, sticky Register card, share button, organizer block, venue info, tabs (`Overview`, `Categories & Fees`, `Draws`, `Schedule`, `Results`, `Rules`).
- `/features`: Tagline for clubs/academies/associations, 7-step numbered list, product preview, 4 grouped feature grids (`Publish & registrations`, `Draws & schedule`, `Live scoring & match day`, `Communities & engagement`), Player Auctions callout.
- `/marketplace` & `/marketplace/join`: Role filter (`Scorer`, `Umpire/Referee`, `Commentator`, `Streamer`), city/sport filter, crew profile cards with hire request modal, join application form.
- `/publish` & `/publish/tournament`: Organisation directory + 6-step tournament creation wizard (Basics → Categories & fees → Registration settings → Venue/schedule → Preview → Publish).
- `/c/[slug]`: Public organisation/community profile (followers/members, hosted tournaments, about, follow/join button).
- `/help`, `/about`, `/contact`, `/demo`, `/download`, `/privacy`, `/terms`, `/sign-in`, `/sign-up`, `/dashboard`.

### Terms & Privacy Structure (Adapted for Peers Sports)
- **Terms of Service:** Acceptance of terms, platform role (tournament/auction management software), responsible user & organizer conduct, registration & Razorpay payment/refund terms, intellectual property, limitation of liability, updates to terms, legal contact (`hello@peerssports.com`).
- **Privacy Policy:** Information collected (account/auth data, tournament & registration details, Razorpay payment metadata without storing raw card/UPI credentials, analytics), how data is used, third-party processors (Razorpay, notifications), data retention & deletion requests, privacy contact (`hello@peerssports.com`).

---

## 2. Reference B: `app.sportinu.com` (Player Auction & Sports Management)

### Auction Platform Architecture
- **Roles:** Super Admin, Auction Organizer, Auctioneer (live console), Team Owner/Manager (bidder), Player (self-registration/status), Viewer (public live page).
- **Pre-Auction Setup:**
  - Auction metadata (name, sport, banner, date/time, venue, public/private code, optional linked tournament).
  - Rules & purse: team virtual purse, base price per category/set, tiered bid increment slabs, min/max squad size, category/overseas caps, retention/RTM rules, bid timer with auto-reset on bid, player ordering mode, unsold re-auction rounds.
  - Teams: name, logo, accent color, assigned owner(s), starting purse, invite link.
  - Players: public registration link + QR, approval queue, CSV/Excel bulk import, sets/categories (Marquee, Set A/B/C, Emerging), retained players, dry-run/reset mode.
- **Live Auction Room (Real-time WebSockets):**
  - **Auctioneer Console:** Current player card, Start/Next/Skip/Pause/Resume, manual bid / adjust bid, **Sold / Unsold**, Undo last bid, Override sold-to-team, Tie-breaker spin wheel (for random draws/ties), End auction, Timer controls.
  - **Team Owner Screen:** Live player card, current bid & leading team, one-tap **Bid** button (auto-disabled with clear reason if purse insufficient / squad full / rule cap hit), remaining purse, max-bid-possible ("Bid Upto"), squad slots left, shortlist/watchlist, live bid feed.
  - **Viewer / Public Page:** Current player, live bid ticker, team purse & squad summary table, recent sold list, up next, unsold pool.
  - **Broadcast Overlay & Projector View:** Transparent OBS overlay URL + fullscreen big-screen display with SOLD stamp animation (respecting `prefers-reduced-motion`).
- **Post-Auction:** Team-wise squad summary, spend/remaining purse, highest buys, CSV/Excel/PDF exports, shareable results page, one-click **Import Squads to Linked Tournament**.
- **Additional Modules Noted:** Academy management (batches, coaches, members, attendance) and Venue/Court slot booking (venues, courts, time slots, Razorpay checkout).
