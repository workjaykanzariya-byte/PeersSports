-- Peers Sports — Phase 1 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

-- 1. Users profile & Google OAuth columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS handle VARCHAR(60) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS athlete_id VARCHAR(20) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS photo_url VARCHAR(255) NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS users_handle_unique ON users(handle);
CREATE UNIQUE INDEX IF NOT EXISTS users_athlete_id_unique ON users(athlete_id);
CREATE UNIQUE INDEX IF NOT EXISTS users_google_id_unique ON users(google_id);

-- 2. Organisations extended fields
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS type VARCHAR(50) NOT NULL DEFAULT 'club';
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS sports JSONB NULL;
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS banner_url VARCHAR(255) NULL;
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS contacts JSONB NULL;
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS social_links JSONB NULL;
ALTER TABLE organisations ADD COLUMN IF NOT EXISTS join_code VARCHAR(20) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS organisations_join_code_unique ON organisations(join_code);

-- 3. Invitations table
CREATE TABLE IF NOT EXISTS invitations (
  id BIGSERIAL PRIMARY KEY,
  organisation_id BIGINT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  invited_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code VARCHAR(32) NOT NULL UNIQUE,
  role VARCHAR(30) NOT NULL DEFAULT 'member',
  expires_at TIMESTAMP NULL,
  max_uses INTEGER NULL,
  uses_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
-- Peers Sports — Phase 2 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS accept_registrations BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS registration_opens_at TIMESTAMP NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS squad_size INTEGER NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS custom_questions JSONB NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS country VARCHAR(80) NOT NULL DEFAULT 'India';
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS map_url VARCHAR(500) NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR';
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS fee_note VARCHAR(500) NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS prize_pool VARCHAR(255) NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS payment_method VARCHAR(40) NOT NULL DEFAULT 'free';
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS payment_notes TEXT NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS rulebook_url VARCHAR(500) NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS whatsapp_url VARCHAR(500) NULL;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS contact VARCHAR(255) NULL;

ALTER TABLE registrations ADD COLUMN IF NOT EXISTS pass_type VARCHAR(40) NOT NULL DEFAULT 'team';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS pass_code VARCHAR(32) NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS answers JSONB NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_proof_url VARCHAR(500) NULL;

CREATE UNIQUE INDEX IF NOT EXISTS registrations_pass_code_unique ON registrations(pass_code);
-- Peers Sports — Phase 3 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

CREATE TABLE IF NOT EXISTS tournament_groups (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  category_id BIGINT NULL REFERENCES tournament_categories(id) ON DELETE SET NULL,
  name VARCHAR(80) NOT NULL,
  qualifiers_count INTEGER NOT NULL DEFAULT 2,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS teams (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  category_id BIGINT NULL REFERENCES tournament_categories(id) ON DELETE SET NULL,
  group_id BIGINT NULL REFERENCES tournament_groups(id) ON DELETE SET NULL,
  name VARCHAR(140) NOT NULL,
  short_code VARCHAR(16) NULL,
  city_or_club VARCHAR(140) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS team_members (
  id BIGSERIAL PRIMARY KEY,
  team_id BIGINT NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  name VARCHAR(140) NOT NULL,
  athlete_id VARCHAR(20) NULL,
  role VARCHAR(60) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS registration_pass_types (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  type VARCHAR(30) NOT NULL DEFAULT 'team',
  capacity INTEGER NULL,
  fee INTEGER NOT NULL DEFAULT 0,
  opens_at TIMESTAMP NULL,
  closes_at TIMESTAMP NULL,
  auto_approve BOOLEAN NOT NULL DEFAULT FALSE,
  email_confirmation BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS courts (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name VARCHAR(80) NOT NULL,
  area_label VARCHAR(80) NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS schedule_settings (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL UNIQUE REFERENCES tournaments(id) ON DELETE CASCADE,
  venue VARCHAR(255) NULL,
  match_length_minutes INTEGER NOT NULL DEFAULT 45,
  parallel_matches INTEGER NOT NULL DEFAULT 2,
  playing_days JSONB NULL,
  breaks JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
-- Peers Sports — Phase 4 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

CREATE TABLE IF NOT EXISTS overlay_settings (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL UNIQUE REFERENCES tournaments(id) ON DELETE CASCADE,
  cricket_style VARCHAR(30) NOT NULL DEFAULT 'classic',
  primary_color VARCHAR(20) NOT NULL DEFAULT '#1D4ED8',
  accent_color VARCHAR(20) NOT NULL DEFAULT '#E11D48',
  position VARCHAR(30) NOT NULL DEFAULT 'bottom-left',
  stream_delay_seconds INTEGER NOT NULL DEFAULT 0,
  sponsors JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS auction_conductors (
  id BIGSERIAL PRIMARY KEY,
  auction_id BIGINT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(40) NOT NULL DEFAULT 'auctioneer',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  UNIQUE (auction_id, user_id)
);

-- Section 3: Multiple tournament posters
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS posters JSONB NULL;

-- Section 5: Organiser Desk (Registration settings, Emails, Overlay)
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS enabled BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS fee_text VARCHAR(100) NULL;
ALTER TABLE registration_pass_types ADD COLUMN IF NOT EXISTS includes_food BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS auto_approve BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS email_on_submit BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS qr_pass_on_approval BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS email_on_rejection BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS approval_note TEXT NULL;

ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS source VARCHAR(30) NOT NULL DEFAULT 'score_ticker';
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS secondary_color VARCHAR(20) NOT NULL DEFAULT '#0F172A';
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS text_color VARCHAR(20) NOT NULL DEFAULT '#FFFFFF';
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS score_color VARCHAR(20) NOT NULL DEFAULT '#38BDF8';
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS cricket_splash BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_tournament_logo BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_team_logos BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_commentary BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_live_badge BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_powered_by BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE overlay_settings ADD COLUMN IF NOT EXISTS show_player_intro BOOLEAN NOT NULL DEFAULT FALSE;

-- Section 6: Crew Application fields
ALTER TABLE crew_profiles ALTER COLUMN contact_phone DROP NOT NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS country VARCHAR(80) NOT NULL DEFAULT 'India';
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS state VARCHAR(100) NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR';
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS fee_per_match INTEGER NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS fee_per_tournament INTEGER NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS negotiable BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS languages JSONB NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS consent_public BOOLEAN NOT NULL DEFAULT FALSE;

-- App Sync: Device push tokens & delta-sync indexes
CREATE TABLE IF NOT EXISTS device_tokens (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(512) NOT NULL UNIQUE,
  platform VARCHAR(20) NOT NULL DEFAULT 'android',
  device_name VARCHAR(120) NULL,
  app_version VARCHAR(40) NULL,
  last_seen_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE INDEX IF NOT EXISTS device_tokens_user_id_idx ON device_tokens(user_id);
CREATE INDEX IF NOT EXISTS registrations_user_updated_idx ON registrations(user_id, updated_at);
CREATE INDEX IF NOT EXISTS tournaments_org_updated_idx ON tournaments(organisation_id, updated_at);
CREATE INDEX IF NOT EXISTS fixture_matches_tourn_updated_idx ON fixture_matches(tournament_id, updated_at);
