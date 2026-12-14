# Feature Parity Checklist — Peers Sports

## 1. SportEve India Parity
- [ ] **1. Organisation pages:** Public profile (`/c/[slug]`), directory (`/publish`), members/followers count, hosted tournaments, follow/join.
- [ ] **2. Tournament publishing:** Multi-step wizard (`/publish/tournament`), public tournament page (`/tournaments/[slug]`), categories, entry fees, individual/doubles/team sign-up, organizer settings, share links.
- [ ] **3. Registrations with Razorpay:** Razorpay order creation, checkout modal, cryptographic signature verification, webhook reconciliation, payment receipts, refund/status tracking, organizer review queue (`/dashboard`), CSV/Excel export.
- [ ] **4. Categories & player import:** CSV/Excel import of players/teams into tournament categories.
- [ ] **5. Smart draws & scheduling:** Knockout, round-robin, group+knockout, seeding, fixture generation, court/slot scheduling with conflict checks (same player/court/time), reschedule.
- [ ] **6. Live scoring (Web + Mobile):** Multi-sport scoring engines (Cricket, Badminton, Football, Tennis, Pickleball, Table Tennis, Squash, Kabaddi, Padel, Carrom), real-time updates via Laravel Reverb, scorer role, undo/correction log.
- [ ] **7. Court overlays / streaming:** Per-court transparent OBS overlay URL (`/overlays/court/[id]`) + fullscreen projector scoreboard (`/display/court/[id]`).
- [ ] **8. Results & standings:** Live standings tables, interactive brackets, match results, public result views.
- [ ] **9. Digital certificates:** Branded PDF templates, per-participant download/share, bulk generation.
- [ ] **10. Player auctions:** Full real-time auction platform (see §2 below).
- [ ] **11. Crew marketplace:** Scorers, umpires/referees, commentators, streamers — browse/filter (`/marketplace`), join application (`/marketplace/join`), admin approval, privacy-preserving hire/booking requests.
- [ ] **12. Communities & engagement:** Communities, play sessions (create/join), leagues & challenges, news, trivia.
- [ ] **13. Public pages & utilities:** Demo booking (`/demo`), contact (`/contact`), help centre (`/help`), download (`/download`), about (`/about`), adapted Terms & Privacy (`/terms`, `/privacy`), animated stats counters.
- [ ] **14. Auth:** Sign in, sign up, OTP login, forgot password, profile, my registrations, my tournaments.
- [ ] **15. Admin panel (`/admin`):** Users, organisations, tournaments, Razorpay payments/transactions, crew approvals, auctions, content (news, trivia, FAQs), demo/contact inbox, site settings.

## 2. Sportinu Auction, Academy & Venue Parity
- [ ] **16. Auction setup:** Rules, virtual purse, bid increment slabs, min/max squad size, category caps, retention/RTM, timer, player order, re-auction rounds, dry-run/reset.
- [ ] **17. Auction teams & players:** Team creation & owner invites, public player registration + QR + Razorpay fee (if applicable), CSV/Excel bulk import, sets/categories, retained players.
- [ ] **18. Live auction room (Reverb):** Auctioneer console (start/next/skip/pause/sold/unsold/undo/override/tie-breaker wheel), Team Owner console (bid, max-bid-possible, shortlist, validation), Public Viewer page, OBS broadcast overlay & projector view.
- [ ] **19. Auction concurrency & integrity:** DB transactions + row/atomic locks, server-side purse/squad/increment/timer validation, idempotency keys, immutable `auction_events` audit log.
- [ ] **20. Post-auction:** Team squads, spend/purse stats, PDF/Excel/CSV export, shareable results, one-click import squads into linked tournament.
- [ ] **21. Academy module:** Batches, coaches, members, attendance tracking.
- [ ] **22. Venue booking module:** Venues, courts, time slots, booking requests with Razorpay checkout.
