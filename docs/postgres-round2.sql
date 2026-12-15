-- Round 2 Parity Fixes — Additive PostgreSQL SQL
-- 1. Cascade delete foreign keys for tournament children
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auctions_tournament_id_foreign;
ALTER TABLE auctions DROP CONSTRAINT IF EXISTS auctions_tournament_id_fkey;
ALTER TABLE auctions
  ADD CONSTRAINT auctions_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE fixture_matches DROP CONSTRAINT IF EXISTS fixture_matches_tournament_id_foreign;
ALTER TABLE fixture_matches DROP CONSTRAINT IF EXISTS fixture_matches_tournament_id_fkey;
ALTER TABLE fixture_matches
  ADD CONSTRAINT fixture_matches_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_tournament_id_foreign;
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_tournament_id_fkey;
ALTER TABLE registrations
  ADD CONSTRAINT registrations_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

ALTER TABLE overlay_settings DROP CONSTRAINT IF EXISTS overlay_settings_tournament_id_foreign;
ALTER TABLE overlay_settings DROP CONSTRAINT IF EXISTS overlay_settings_tournament_id_fkey;
ALTER TABLE overlay_settings
  ADD CONSTRAINT overlay_settings_tournament_id_fkey
  FOREIGN KEY (tournament_id) REFERENCES tournaments(id) ON DELETE CASCADE;

-- Phase 3: Schedule playing days & breaks + Pass type open/close dates
ALTER TABLE schedule_settings ADD COLUMN IF NOT EXISTS playing_days JSONB NULL;
ALTER TABLE schedule_settings ADD COLUMN IF NOT EXISTS breaks JSONB NULL;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS opens_at TIMESTAMP NULL;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS closes_at TIMESTAMP NULL;
