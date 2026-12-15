# Peers Sports — App Backend Changelog (`CHANGELOG_APP_BACKEND.md`)

## Part A: Answers & Collection
- Created `FLUTTER_API_ANSWERS.md` with live JSON samples from seeded `PeersSports` data, bid validation rules, `permissions` object breakdown, sync deletion guidance, tournament payload schema, role lists, and Reverb/Pusher broadcasting auth settings.
- Updated `peers_sports.postman_collection.json` (105 endpoints, sample bodies, and example responses).

## Part B: Bug Fixes (1 Commit Each + Tests)
1. Fixed `AuctionController::canControlAuction` calling non-existent `OrganisationPermission::hasRole()` → switched to `hasAtLeast()`.
2. Fixed `OrganisationController::store` undefined `sport_focus` key when omitted → defaults safely to `Multi-Sport` or first sport.
3. Fixed `PaymentController::createOrder` to verify caller owns the payable (`403` otherwise) and `verify` to never downgrade a `paid` payment to `failed`.
4. Fixed `PublicContentController::certificatePdf` to normalize verification code to uppercase.
5. Fixed `PublicContentController::bookVenue` to reject past dates (`after_or_equal:today`) and overlapping court/time slots with `422`.
6. Fixed `UploadController::store` to enforce auth and `$file->isValid()` inside the controller.
7. Fixed `AuctionEngine::markSold` and `nextPlayer` state validation (cannot sell non-live/empty slot; cannot advance while a bid is open without `force=true`).
8. Fixed `AuctionEngine::placeBid` duplicate `idempotency_key` to return full response including `auction`.

## Part C: New Flutter Backend Features
1. **Real-Time Broadcasting:** Added `config/broadcasting.php`, `routes/channels.php`, and `/broadcasting/auth` with `auth:sanctum` for private channels `auction.{id}`, `match.{id}`, and `user.{id}`.
2. **Live Scoring Event Log:** Added `match_events` table, `MatchEvent` model, `MatchScoringService` (cricket, racket sports, football/goal sports), and `MatchScoringController` (`POST /matches/{id}/events` batch idempotent on `client_event_id`, `GET /matches/{id}/events?after_seq=`, `POST /matches/{id}/events/undo`).
3. **Standings & Winners:** Added `GET /tournaments/{slug}/standings`, `GET /tournaments/{slug}/winners`, and automatic knockout next-round fixture creation when a round finishes.
4. **Notifications & FCM Push:** Added `notifications` table, `AppNotification` model, `NotificationController` (`GET /notifications`, `POST /notifications/{id}/read`, `POST /notifications/read-all`), `NotificationDispatcher`, and queued `SendFcmPushJob` (`services.fcm.server_key`).
5. **Transactional Emails:** Added `PeersTransactionalMail` wired into password reset, registration submit, approval (with pass/QR), and rejection, respecting tournament email flags.
6. **Crew Flow:** Added `GET /my/crew-bookings`, `POST /crew-bookings/{id}/accept`, `POST /crew-bookings/{id}/decline` with phone reveal only after acceptance.
7. **Certificates:** Added `POST /tournaments/{slug}/manage/certificates` (`admin+`) and `GET /my/certificates`.
8. **App Config:** Added `GET /app-config` (`min_supported_version`, `latest_version`, `force_update`, store URLs, `maintenance`, `online_payments_enabled` default `false`).
9. **Pagination:** Added optional `?page=&per_page=` + `meta` block to organisations, auctions, crew, members, and venues (keeping unpaginated response when `page` is omitted).
10. **Player Stats & Linking:** Added `player_stats` table, `PlayerStat` model, `GET /users/{id}/stats`, and `team_members.athlete_id` → `user_id` backfill.

## Not Done (Optional / Out of Scope)
- **Part C #11 (Optional):** Refresh token rotation, phone OTP login, and community feed/news/trivia were skipped as instructed ("Skip these unless asked").
