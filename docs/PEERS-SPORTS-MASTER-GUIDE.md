# Peers Sports — Plain-English Functionalities & Flutter App Master Guide

> **Note:** This guide is based on the **actual implemented website (`web/`) and Laravel API (`backend/routes/api.php`)** as of `2026-12-14`. Once the Claude Web-vs-App sheet is shared (CSV / paste / browser), any additional split rules can be merged right into this document.

---

## 1. How Website & Mobile App Work Together (Instant Auto-Sync)

- **One shared brain:** Both the Next.js Website (`localhost:3000`) and the Flutter Mobile App talk to the **same Laravel API (`/api/v1`)** and **same PostgreSQL database**.
- **Instant login & data sync:** When any user signs up or logs in on the website, their profile, Athlete ID (`PS-XXXXXX`), organisations, roles, tournaments, registrations, matches, and auctions are immediately available when they sign in on the Flutter app.
- **Multi-device tokens:** Logging out on the website does **not** log the user out on the Flutter app (each device has its own Sanctum token).
- **Real-time sync endpoints for Flutter:**
  - `GET /api/v1/sync` (supports `?since=<ISO8601>` for fast delta updates)
  - `GET /api/v1/sync/stream` (SSE live stream that notifies the app immediately when data changes on the web)
  - `POST /api/v1/devices/register` & `DELETE /api/v1/devices/{token}` (FCM/APNs push token registration)
  - `GET /api/v1/auth/sessions` & `DELETE /api/v1/auth/sessions/{id}` (view/revoke active web & app sessions)

---

## 2. Plain-English Breakdown: What Users Can Do (Web vs App)

### A. Accounts, Profile & Roles
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Sign up / Sign in / Google Sign-in / Forgot password** | Create an account or log in with email/password or Google. | Yes (`/sign-in`, `/sign-up`, `/forgot-password`) | Yes (`/api/v1/auth/*`) |
| **Player Profile & Athlete ID** | Every user gets a unique `@handle` and `PS-XXXXXX` Athlete ID, plus name, email, and photo. Required before registering for tournaments. | Yes (`/profile`) | Yes (`/api/v1/profile`) |
| **Multi-device session control** | View active Web and App logins and sign out a device remotely. | API ready | Yes (`/api/v1/auth/sessions`) |

### B. Organisations & Communities
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Create & edit an Organisation** | Clubs, schools, academies, turf arenas, associations, or independent organisers create a branded org page with logo, city, sports, and social links. | Yes (`/publish/organisation/new`, `/publish/organisation/[slug]/edit`) | Optional / API ready (`/api/v1/organisations`) |
| **Public Organisation Page** | Anyone can view an org's logo, banner, member count, tournaments, and join. | Yes (`/c/[slug]`) | Yes (`/api/v1/organisations/{slug}`) |
| **Manage Staff & Members** | Owners/Admins search members, change roles (`Owner`, `Admin`, `Moderator`, `Scorer`, `Member`), remove members, add directly, or share a join code / QR / invite link. | Yes (`/publish/organisation/[slug]/members`) | Optional / API ready |
| **Join & Leave Communities** | Players join orgs via join code or public page and see all joined communities. | Yes (`/communities`) | Yes (`/api/v1/my/communities`, `/api/v1/organisations/join-code`) |

### C. Tournaments & Player Registration
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Browse & Filter Tournaments** | Search tournaments across 14 sports (Cricket, Badminton, Football, Tennis, Pickleball, Table Tennis, Squash, Kabaddi, Padel, Carrom, Volleyball, Basketball, Chess, Race Sports) by status (Live, Upcoming, Completed, Play days), sport, and venue. | Yes (`/tournaments`) | Yes (`/api/v1/tournaments`) |
| **Create & Edit Tournament** | Organisers create multi-category tournaments with dates, squad size (5–15), divisions, custom registration questions, poster uploads, rulebook PDF, and payment method (Free, UPI, Bank, Cash, Contact organiser, or Razorpay). | Yes (`/publish/tournament`, `/publish/tournament/edit`) | Optional / API ready (`POST /api/v1/tournaments`) |
| **Public Tournament Page** | Shows Overview, Teams/Players, Events, Draws, Matches, Standings, Winners, Share, and Register. | Yes (`/tournaments/[slug]`) | Yes (`/api/v1/tournaments/{slug}`) |
| **Register for a Tournament** | Players register individually, as doubles, or as a full team with squad, answer custom questions, and upload payment proof or pay via Razorpay. | Yes (`/tournaments/[slug]/register`) | Yes (`POST /api/v1/tournaments/{slug}/register`) |

### D. Organiser Desk (Tournament Operations)
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Registration Inbox & Settings** | Approve/reject entries, view squads, cancel/edit confirmed entries, export CSV / Copy for Sheets, configure Team/Visitor/VIP passes, and email/auto-approve rules. | Yes (`/tournaments/[slug]/manage`) | Optional / API ready |
| **Categories, Teams & Groups** | Add/edit/remove categories, create teams & squads, set groups, qualifiers per group, and auto-assign remaining teams evenly. | Yes (`/tournaments/[slug]/manage`) | Yes (`/api/v1/tournaments/{slug}/manage/*`) |
| **QR Check-in** | Each confirmed player/team gets a QR pass code; staff scan or search by name/email/phone/pass code to check them in at the venue. | Yes (`/tournaments/[slug]/manage`) | **Primary in App** (`POST /api/v1/tournaments/{slug}/manage/check-in`) |
| **Draws, Matches, Schedule & Areas** | Generate Knockout, Round Robin, or Group+Knockout draws; schedule courts/time slots with clash checks; assign matches to courts/grounds. | Yes (`/tournaments/[slug]/manage`) | View & Update (`PATCH /api/v1/tournaments/{slug}/manage/matches/{matchId}`) |

### E. Live Scoring, Broadcast Overlays & Certificates
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Live Ball-by-Ball / Point Scoring** | Scorers update live match scores court-side. *(Website shows a note that live scoring happens in the mobile app.)* | API ready only (`PATCH /api/v1/matches/{matchId}/score`) | **App-Only Primary Screen** |
| **OBS Broadcast Overlays** | Organisers configure scorebug styles, colours, sponsors, and copy transparent OBS Browser Source URLs for tournaments, courts, and auctions. | Yes (`/tournaments/[slug]/overlay-settings`, `/overlays/*`) | View / Share URLs only |
| **Digital Certificates** | Public verification by certificate code + PDF download on the website. Issuing belongs to the mobile app. | Verify only (`/certificates`) | **Issue in App**; Verify in both |

### F. Player Auctions & Crew Marketplace
| Feature | Simple Explanation | Website | Flutter App |
|---|---|---|---|
| **Live Player Auctions** | Enable auction on a tournament, configure purse & increment slabs, add teams/players/conductors, run live bidding (`bid`, `next-player`, `sold`, `unsold`, `undo`, `pause`), and view public results. | Yes (`/auctions`, `/auctions/[slug]`, `/tournaments/[slug]/manage`) | Yes (`/api/v1/auctions/*`) |
| **Crew Marketplace** | Scorers, Umpires/Referees, and Streamers apply with sport checkboxes, city, availability, and fees; organisers book crew (phone hidden until accepted). | Yes (`/marketplace`, `/marketplace/join`) | Yes (`/api/v1/marketplace/*`) |

### G. App-Only / Future App Features (API-First)
Per the product architecture, these belong primarily to the **Flutter Mobile App** (no standalone web UI screens):
- Live ball-by-ball / point-by-point court-side scoring
- Issuing digital certificates
- Player stats linking & career profiles
- Community feed, play sessions, news, trivia, push notifications, and AI match summaries

---

## 3. Quick API Reference for the Flutter Developer

- **Base URL:** `<API_HOST>/api/v1`
- **Auth Header:** `Authorization: Bearer <sanctum_token>` + `Accept: application/json`
- **On Login / App Launch:**
  1. Call `POST /auth/login` (or `/auth/register`, `/auth/google`) with `device_name: "peers-sports-android"` (or `"peers-sports-ios"`).
  2. Call `POST /devices/register` with FCM/APNs token + `platform`.
  3. Call `GET /sync` for initial hydration, then subscribe to `GET /sync/stream` (SSE) and pass `?since=<server_time>` on subsequent `GET /sync` calls.
