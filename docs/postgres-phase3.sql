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
