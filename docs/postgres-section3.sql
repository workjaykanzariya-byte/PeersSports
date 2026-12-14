-- Peers Sports — Section 3 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS posters JSONB NULL;
