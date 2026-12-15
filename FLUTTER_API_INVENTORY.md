# Peers Sports — Flutter App API & Database Inventory

> **Scope:** Code-verified inventory of the Laravel API (`/api/v1` + `/broadcasting/auth`) and PostgreSQL schema (`PeersSports`).
> **Raw artifacts:** `routes.json` (105 API routes) and `schema.sql` (43 PostgreSQL tables).

---

## Section 1: Platform Basics

1. **Base URL Pattern (env names only)**
   - **Local:** `http://127.0.0.1:8000/api/v1` (`APP_URL` on backend, `NEXT_PUBLIC_API_URL` on web)
   - **Staging / Production:** `https://<APP_URL>/api/v1` (none deployed yet; CORS allows `peerssports.com`)
2. **Authentication:** Laravel Sanctum (`Authorization: Bearer <token>`, `Accept: application/json`). Long-lived tokens with multi-device support (`device_name`, `GET /auth/sessions`, `DELETE /auth/sessions/{id}`). Email/password + Google `id_token` implemented; OTP not implemented.
3. **Roles & Permissions:** Organisation hierarchy (`member < scorer < moderator < admin < owner`) enforced via `OrganisationPermission::authorize` / `hasAtLeast`. Auction control for `auction_conductors` + org `admin`/`owner`; bidding for `auction_teams.owner_user_id`, conductors, or org `admin`/`owner`.
4. **Pagination & Formats:** `GET /tournaments` is paginated (`12/page`). Optional `?page=&per_page=` with `meta` block on `organisations`, `auctions`, `marketplace/crew`, `organisations/{slug}/members`, and `venues` (unpaginated when `page` is omitted). ISO-8601 UTC dates; integer INR money (`*100` paise for Razorpay).
5. **Errors (`APP_DEBUG=false`):** Clean JSON (`422` validation with `errors`, `401`, `403`, `404`, `500` without SQL/traces).
6. **Uploads:** `POST /api/v1/uploads` (`file` max 5 MB `jpg,jpeg,png,webp,gif,pdf`, optional `folder`), stored on `public` disk.
7. **Real-Time:** `config/broadcasting.php` (Reverb/Pusher/log/null), `routes/channels.php`, `POST /broadcasting/auth` (`auth:sanctum`), private channels `auction.{id}`, `match.{id}`, `user.{id}`; plus SSE `GET /api/v1/sync/stream`.
8. **Payments:** Razorpay endpoints preserved; `GET /app-config` returns `online_payments_enabled` (default `false`).
9. **Notifications & Email:** `notifications` table + `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all`, `SendFcmPushJob` (`services.fcm.server_key`), `PeersTransactionalMail` for password reset and registration submit/approve/reject.

---

## Section 2: Endpoint Summary (105 `/api/v1` Routes + `/broadcasting/auth`)

- **Auth, Profile, Sync & Notifications:** `POST /auth/register`, `POST /auth/login`, `POST /auth/google`, `POST /auth/forgot-password`, `POST /auth/reset-password`, `POST /auth/logout`, `GET /auth/me`, `GET /auth/sessions`, `DELETE /auth/sessions/{id}`, `PATCH /profile`, `GET /dashboard`, `GET /my/organisations`, `GET /my/communities`, `GET /sync`, `GET /sync/stream`, `POST /devices/register`, `DELETE /devices/{token}`, `GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all`, `POST /broadcasting/auth`.
- **Organisations & Members:** `GET /organisations`, `POST /organisations`, `GET /organisations/{slug}`, `PATCH /organisations/{slug}`, `POST /organisations/join-code`, `POST /organisations/{slug}/follow`, `DELETE /organisations/{slug}/leave`, `GET /organisations/{slug}/members`, `POST /organisations/{slug}/members`, `PATCH /organisations/{slug}/members/{userId}`, `DELETE /organisations/{slug}/members/{userId}`, `POST /organisations/{slug}/invitations`.
- **Tournaments, Registration & Standings:** `GET /tournaments`, `POST /tournaments`, `GET /tournaments/{slug}`, `PATCH /tournaments/{slug}`, `DELETE /tournaments/{slug}`, `POST /tournaments/{slug}/toggle-registrations`, `POST /tournaments/{slug}/register`, `POST /tournaments/{slug}/draws`, `GET /tournaments/{slug}/standings`, `GET /tournaments/{slug}/winners`, `GET /tournaments/{slug}/overlay`, `PATCH /tournaments/{slug}/overlay`.
- **Organiser Desk (`/tournaments/{slug}/manage`):** `GET /manage`, `POST /manage/registrations/{regId}`, `PATCH /manage/registrations/{regId}`, `PATCH /manage/email-settings`, `POST /manage/pass-types`, `POST /manage/categories`, `DELETE /manage/categories/{catId}`, `POST /manage/groups`, `POST /manage/teams`, `POST /manage/teams/assign-evenly`, `PATCH /manage/teams/{teamId}`, `DELETE /manage/teams/{teamId}`, `POST /manage/check-in`, `POST /manage/draws`, `PATCH /manage/matches/{matchId}`, `POST /manage/schedule`, `POST /manage/courts`, `POST /manage/certificates`, `POST /manage/auction/enable`, `PATCH /manage/auction/config`, `POST /manage/auction/teams`, `POST /manage/auction/players`, `POST /manage/auction/conductors`.
- **Scoring & Matches:** `PATCH /matches/{matchId}/score`, `POST /matches/{id}/events`, `GET /matches/{id}/events`, `POST /matches/{id}/events/undo`.
- **Auctions:** `GET /auctions`, `POST /auctions`, `GET /auctions/{slug}`, `POST /auctions/{slug}/players/register`, `POST /auctions/{id}/bid`, `POST /auctions/{id}/next-player`, `POST /auctions/{id}/sold`, `POST /auctions/{id}/unsold`, `POST /auctions/{id}/undo`, `POST /auctions/{id}/toggle-pause`, `POST /auctions/{id}/import-to-tournament`.
- **Crew Marketplace:** `GET /marketplace/crew`, `POST /marketplace/join`, `POST /marketplace/crew/{id}/book`, `GET /my/crew-bookings`, `POST /crew-bookings/{id}/accept`, `POST /crew-bookings/{id}/decline`.
- **Certificates, Stats, Config & Content:** `GET /certificates/{code}`, `GET /certificates/{code}/pdf`, `GET /my/certificates`, `GET /users/{id}/stats`, `GET /app-config`, `GET /faqs`, `POST /inquiries`, `GET /stats`, `GET /play-sessions`, `GET /academies`, `GET /venues`, `POST /venues/{id}/book`, `POST /uploads`, `GET /payments/config`, `POST /payments/razorpay/order`, `POST /payments/razorpay/verify`, `POST /webhooks/razorpay`.

---

## Section 3: Database Dictionary (43 Tables in `schema.sql`)
Includes all 40 base/Round-2 tables (`users`, `personal_access_tokens`, `password_reset_tokens`, `device_tokens`, `sessions`, `cache`, `cache_locks`, `jobs`, `job_batches`, `failed_jobs`, `organisations`, `organisation_members`, `invitations`, `tournaments`, `tournament_categories`, `registrations`, `registration_pass_types`, `tournament_groups`, `teams`, `team_members`, `fixture_matches`, `courts`, `schedule_settings`, `overlay_settings`, `auctions`, `auction_teams`, `auction_players`, `auction_bids`, `auction_events`, `auction_conductors`, `payments`, `crew_profiles`, `crew_bookings`, `certificates`, `academies`, `venues`, `venue_bookings`, `play_sessions`, `faqs`, `inquiries`) plus **3 Part C tables**:
- **`match_events`**: `id`, `match_id` (FK→`fixture_matches` CASCADE), `seq`, `type`, `payload` (jsonb), `client_event_id` (unique), `created_by` (FK→`users` SET NULL), timestamps.
- **`notifications`**: `id`, `user_id` (FK→`users` CASCADE), `type`, `title`, `body`, `data` (jsonb), `read_at`, timestamps.
- **`player_stats`**: `id`, `user_id` (FK→`users` CASCADE), `sport`, `matches`, `wins`, `runs`, `wickets`, `goals`, `extra` (jsonb), timestamps; unique `(user_id, sport)`.

---

## Section 4: Mobile Gap Analysis Summary
- **Implemented:** Mobile email/Google login & sessions, QR check-in & pass display, deep links & QR invite, camera/gallery uploads, real-time private channels & `/broadcasting/auth`, live scoring `match_events` batch/undo, server-computed standings/winners & knockout auto-advance, notifications + FCM queue job, transactional emails, crew accept/decline + phone reveal, certificate issue & `/my/certificates`, `/app-config`, pagination, and `player_stats`.
- **Not Implemented (Skipped per Part C #11):** Refresh token rotation, phone OTP login, and community feed/news/trivia.
