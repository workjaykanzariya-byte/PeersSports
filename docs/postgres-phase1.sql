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
