-- Part C Flutter App Backend — Additive PostgreSQL SQL

-- #2 Live scoring event log
CREATE TABLE IF NOT EXISTS match_events (
  id BIGSERIAL PRIMARY KEY,
  match_id BIGINT NOT NULL REFERENCES fixture_matches(id) ON DELETE CASCADE,
  seq INTEGER NOT NULL,
  type VARCHAR(40) NOT NULL,
  payload JSONB NULL,
  client_event_id VARCHAR(120) NOT NULL UNIQUE,
  created_by BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
CREATE INDEX IF NOT EXISTS match_events_match_seq_idx ON match_events(match_id, seq);

-- #4 Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(60) NOT NULL,
  title VARCHAR(160) NOT NULL,
  body TEXT NOT NULL,
  data JSONB NULL,
  read_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
CREATE INDEX IF NOT EXISTS notifications_user_read_idx ON notifications(user_id, read_at);

-- #10 Player stats & team_members.athlete_id link
CREATE TABLE IF NOT EXISTS player_stats (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sport VARCHAR(40) NOT NULL,
  matches INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  runs INTEGER NOT NULL DEFAULT 0,
  wickets INTEGER NOT NULL DEFAULT 0,
  goals INTEGER NOT NULL DEFAULT 0,
  extra JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  UNIQUE (user_id, sport)
);

ALTER TABLE team_members ADD COLUMN IF NOT EXISTS user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS athlete_id VARCHAR(20) NULL;
UPDATE team_members
SET user_id = u.id
FROM users u
WHERE team_members.user_id IS NULL
  AND team_members.athlete_id IS NOT NULL
  AND u.athlete_id = team_members.athlete_id;
