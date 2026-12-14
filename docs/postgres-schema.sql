-- Peers Sports — PostgreSQL 15+ Schema (for Adminer -> SQL command)
-- Database: PeersSports | Schema: public

-- 1. Core Laravel / Auth / Sanctum Tables
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  email_verified_at TIMESTAMP NULL,
  password VARCHAR(255) NOT NULL,
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
  email VARCHAR(255) PRIMARY KEY,
  token VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id VARCHAR(255) PRIMARY KEY,
  user_id BIGINT NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  payload TEXT NOT NULL,
  last_activity INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_last_activity_idx ON sessions(last_activity);

CREATE TABLE IF NOT EXISTS personal_access_tokens (
  id BIGSERIAL PRIMARY KEY,
  tokenable_type VARCHAR(255) NOT NULL,
  tokenable_id BIGINT NOT NULL,
  name TEXT NOT NULL,
  token VARCHAR(64) NOT NULL UNIQUE,
  abilities TEXT NULL,
  last_used_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
CREATE INDEX IF NOT EXISTS pat_tokenable_idx ON personal_access_tokens(tokenable_type, tokenable_id);

-- 2. Organisations
CREATE TABLE IF NOT EXISTS organisations (
  id BIGSERIAL PRIMARY KEY,
  owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  sport_focus VARCHAR(255) NOT NULL DEFAULT 'Multi-Sport',
  city VARCHAR(255) NOT NULL,
  description TEXT NULL,
  logo_url VARCHAR(255) NULL,
  members_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS organisation_members (
  id BIGSERIAL PRIMARY KEY,
  organisation_id BIGINT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(50) NOT NULL DEFAULT 'member',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  UNIQUE (organisation_id, user_id)
);

-- 3. Tournaments, Categories, Registrations & Fixtures
CREATE TABLE IF NOT EXISTS tournaments (
  id BIGSERIAL PRIMARY KEY,
  organisation_id BIGINT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  created_by BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  sport VARCHAR(40) NOT NULL,
  format VARCHAR(40) NOT NULL DEFAULT 'knockout',
  status VARCHAR(30) NOT NULL DEFAULT 'upcoming',
  city VARCHAR(100) NOT NULL,
  venue VARCHAR(255) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  registration_deadline TIMESTAMP NULL,
  description TEXT NULL,
  rules TEXT NULL,
  cover_url VARCHAR(255) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
CREATE INDEX IF NOT EXISTS tournaments_sport_idx ON tournaments(sport);
CREATE INDEX IF NOT EXISTS tournaments_status_idx ON tournaments(status);
CREATE INDEX IF NOT EXISTS tournaments_city_idx ON tournaments(city);

CREATE TABLE IF NOT EXISTS tournament_categories (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  entry_type VARCHAR(20) NOT NULL DEFAULT 'individual',
  entry_fee INTEGER NOT NULL DEFAULT 0,
  max_entries INTEGER NULL,
  age_group VARCHAR(50) NULL,
  gender VARCHAR(30) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS registrations (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES tournament_categories(id) ON DELETE CASCADE,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  participant_name VARCHAR(255) NOT NULL,
  partner_name VARCHAR(255) NULL,
  team_name VARCHAR(255) NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  roster JSONB NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending_payment',
  payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
  amount_inr INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS fixture_matches (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES tournament_categories(id) ON DELETE CASCADE,
  round_name VARCHAR(60) NOT NULL,
  match_number INTEGER NOT NULL DEFAULT 1,
  court_name VARCHAR(60) NULL,
  scheduled_at TIMESTAMP NULL,
  participant_a_name VARCHAR(255) NOT NULL,
  participant_b_name VARCHAR(255) NOT NULL,
  score_a VARCHAR(60) NULL,
  score_b VARCHAR(60) NULL,
  score_payload JSONB NULL,
  winner_name VARCHAR(255) NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'scheduled',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

-- 4. Razorpay Payments
CREATE TABLE IF NOT EXISTS payments (
  id BIGSERIAL PRIMARY KEY,
  payable_type VARCHAR(255) NOT NULL,
  payable_id BIGINT NOT NULL,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  provider VARCHAR(30) NOT NULL DEFAULT 'razorpay',
  razorpay_order_id VARCHAR(255) NOT NULL UNIQUE,
  razorpay_payment_id VARCHAR(255) NULL,
  razorpay_signature VARCHAR(255) NULL,
  amount_paise BIGINT NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'INR',
  status VARCHAR(30) NOT NULL DEFAULT 'created',
  receipt VARCHAR(255) NULL,
  payload JSONB NULL,
  verified_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
CREATE INDEX IF NOT EXISTS payments_payable_idx ON payments(payable_type, payable_id);
CREATE INDEX IF NOT EXISTS payments_rzp_pay_idx ON payments(razorpay_payment_id);

-- 5. Crew, Community, Academy, Venues, Certificates
CREATE TABLE IF NOT EXISTS crew_profiles (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(30) NOT NULL,
  sports JSONB NOT NULL,
  city VARCHAR(100) NOT NULL,
  experience_years INTEGER NOT NULL DEFAULT 1,
  day_rate_inr INTEGER NOT NULL DEFAULT 1500,
  availability VARCHAR(255) NOT NULL DEFAULT 'Weekends',
  contact_phone VARCHAR(30) NOT NULL,
  bio TEXT NULL,
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS crew_bookings (
  id BIGSERIAL PRIMARY KEY,
  crew_profile_id BIGINT NOT NULL REFERENCES crew_profiles(id) ON DELETE CASCADE,
  organizer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tournament_id BIGINT NULL REFERENCES tournaments(id) ON DELETE SET NULL,
  event_date DATE NOT NULL,
  message TEXT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS play_sessions (
  id BIGSERIAL PRIMARY KEY,
  host_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  sport VARCHAR(40) NOT NULL,
  city VARCHAR(100) NOT NULL,
  venue VARCHAR(255) NOT NULL,
  starts_at TIMESTAMP NOT NULL,
  max_players INTEGER NOT NULL DEFAULT 12,
  skill_level VARCHAR(40) NOT NULL DEFAULT 'Open',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS faqs (
  id BIGSERIAL PRIMARY KEY,
  category VARCHAR(60) NOT NULL,
  question VARCHAR(255) NOT NULL,
  answer TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS inquiries (
  id BIGSERIAL PRIMARY KEY,
  type VARCHAR(20) NOT NULL DEFAULT 'contact',
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(30) NULL,
  organisation VARCHAR(255) NULL,
  sport VARCHAR(255) NULL,
  message TEXT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS certificates (
  id BIGSERIAL PRIMARY KEY,
  tournament_id BIGINT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  registration_id BIGINT NULL REFERENCES registrations(id) ON DELETE SET NULL,
  recipient_name VARCHAR(255) NOT NULL,
  achievement VARCHAR(255) NOT NULL DEFAULT 'Participant',
  verification_code VARCHAR(255) NOT NULL UNIQUE,
  issued_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS academies (
  id BIGSERIAL PRIMARY KEY,
  organisation_id BIGINT NOT NULL REFERENCES organisations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  sport VARCHAR(40) NOT NULL,
  city VARCHAR(100) NOT NULL,
  batches JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS venues (
  id BIGSERIAL PRIMARY KEY,
  organisation_id BIGINT NULL REFERENCES organisations(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  sports JSONB NOT NULL,
  hourly_rate_inr INTEGER NOT NULL DEFAULT 800,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS venue_bookings (
  id BIGSERIAL PRIMARY KEY,
  venue_id BIGINT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  court_name VARCHAR(60) NOT NULL,
  booking_date DATE NOT NULL,
  time_slot VARCHAR(40) NOT NULL,
  amount_inr INTEGER NOT NULL,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'unpaid',
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

-- 6. Player Auctions
CREATE TABLE IF NOT EXISTS auctions (
  id BIGSERIAL PRIMARY KEY,
  organizer_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tournament_id BIGINT NULL REFERENCES tournaments(id) ON DELETE SET NULL,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  sport VARCHAR(40) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'upcoming',
  city VARCHAR(100) NOT NULL,
  venue VARCHAR(255) NULL,
  starts_at TIMESTAMP NOT NULL,
  team_purse BIGINT NOT NULL DEFAULT 1000000,
  min_squad_size INTEGER NOT NULL DEFAULT 11,
  max_squad_size INTEGER NOT NULL DEFAULT 18,
  bid_timer_seconds INTEGER NOT NULL DEFAULT 20,
  registration_fee INTEGER NOT NULL DEFAULT 0,
  increment_slabs JSONB NULL,
  current_player_id BIGINT NULL,
  current_bid BIGINT NULL,
  leading_team_id BIGINT NULL,
  timer_ends_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS auction_teams (
  id BIGSERIAL PRIMARY KEY,
  auction_id BIGINT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  owner_user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  short_code VARCHAR(10) NOT NULL,
  color_hex VARCHAR(20) NOT NULL DEFAULT '#1D4ED8',
  logo_url VARCHAR(255) NULL,
  initial_purse BIGINT NOT NULL,
  remaining_purse BIGINT NOT NULL,
  players_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS auction_players (
  id BIGSERIAL PRIMARY KEY,
  auction_id BIGINT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  photo_url VARCHAR(255) NULL,
  role VARCHAR(60) NOT NULL,
  city VARCHAR(100) NULL,
  age INTEGER NULL,
  category_set VARCHAR(40) NOT NULL DEFAULT 'Set A',
  base_price BIGINT NOT NULL DEFAULT 10000,
  sold_price BIGINT NULL,
  sold_team_id BIGINT NULL REFERENCES auction_teams(id) ON DELETE SET NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  approved BOOLEAN NOT NULL DEFAULT TRUE,
  payment_status VARCHAR(30) NOT NULL DEFAULT 'free',
  stats JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS auction_bids (
  id BIGSERIAL PRIMARY KEY,
  auction_id BIGINT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  auction_player_id BIGINT NOT NULL REFERENCES auction_players(id) ON DELETE CASCADE,
  auction_team_id BIGINT NOT NULL REFERENCES auction_teams(id) ON DELETE CASCADE,
  user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  amount BIGINT NOT NULL,
  idempotency_key VARCHAR(100) NULL UNIQUE,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS auction_events (
  id BIGSERIAL PRIMARY KEY,
  auction_id BIGINT NOT NULL REFERENCES auctions(id) ON DELETE CASCADE,
  actor_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
  event_type VARCHAR(50) NOT NULL,
  payload JSONB NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
);
