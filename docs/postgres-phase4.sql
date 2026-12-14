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
