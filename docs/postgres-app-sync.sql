-- Additive PostgreSQL schema for Website <-> Mobile App Instant Sync
-- Safe to run in Adminer; never drops or alters existing data.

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
