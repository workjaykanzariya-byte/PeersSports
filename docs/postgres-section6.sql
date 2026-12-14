-- Peers Sports — Section 6 Additive PostgreSQL 15+ Migration
-- Run in Adminer -> PeersSports -> public -> SQL command

ALTER TABLE crew_profiles ALTER COLUMN contact_phone DROP NOT NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS country VARCHAR(80) NOT NULL DEFAULT 'India';
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS state VARCHAR(100) NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR';
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS fee_per_match INTEGER NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS fee_per_tournament INTEGER NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS negotiable BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS languages JSONB NULL;
ALTER TABLE crew_profiles ADD COLUMN IF NOT EXISTS consent_public BOOLEAN NOT NULL DEFAULT FALSE;
