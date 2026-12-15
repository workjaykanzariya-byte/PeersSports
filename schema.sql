--
-- PostgreSQL database dump
--

\restrict 8WWSpiTcV2sga6moetGmL0X3Cy3EGrvVQqB3Pn5P3fKLAYZoLcXBLi53kdsjegV

-- Dumped from database version 19.0
-- Dumped by pg_dump version 19.0

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: academies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.academies (
    id bigint NOT NULL,
    organisation_id bigint NOT NULL,
    name character varying(255) NOT NULL,
    sport character varying(40) NOT NULL,
    city character varying(100) NOT NULL,
    batches jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: academies_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.academies_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: academies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.academies_id_seq OWNED BY public.academies.id;


--
-- Name: auction_bids; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auction_bids (
    id bigint NOT NULL,
    auction_id bigint NOT NULL,
    auction_player_id bigint NOT NULL,
    auction_team_id bigint NOT NULL,
    user_id bigint,
    amount bigint NOT NULL,
    idempotency_key character varying(100),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auction_bids_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auction_bids_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auction_bids_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auction_bids_id_seq OWNED BY public.auction_bids.id;


--
-- Name: auction_conductors; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auction_conductors (
    id bigint NOT NULL,
    auction_id bigint NOT NULL,
    user_id bigint NOT NULL,
    role character varying(40) DEFAULT 'auctioneer'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auction_conductors_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auction_conductors_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auction_conductors_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auction_conductors_id_seq OWNED BY public.auction_conductors.id;


--
-- Name: auction_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auction_events (
    id bigint NOT NULL,
    auction_id bigint NOT NULL,
    actor_id bigint,
    event_type character varying(50) NOT NULL,
    payload jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auction_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auction_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auction_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auction_events_id_seq OWNED BY public.auction_events.id;


--
-- Name: auction_players; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auction_players (
    id bigint NOT NULL,
    auction_id bigint NOT NULL,
    user_id bigint,
    name character varying(255) NOT NULL,
    photo_url character varying(255),
    role character varying(60) NOT NULL,
    city character varying(100),
    age integer,
    category_set character varying(40) DEFAULT 'Set A'::character varying NOT NULL,
    base_price bigint DEFAULT '10000'::bigint NOT NULL,
    sold_price bigint,
    sold_team_id bigint,
    status character varying(30) DEFAULT 'pending'::character varying NOT NULL,
    approved boolean DEFAULT true NOT NULL,
    payment_status character varying(30) DEFAULT 'free'::character varying NOT NULL,
    stats jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auction_players_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auction_players_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auction_players_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auction_players_id_seq OWNED BY public.auction_players.id;


--
-- Name: auction_teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auction_teams (
    id bigint NOT NULL,
    auction_id bigint NOT NULL,
    owner_user_id bigint,
    name character varying(255) NOT NULL,
    short_code character varying(10) NOT NULL,
    color_hex character varying(20) DEFAULT '#1D4ED8'::character varying NOT NULL,
    logo_url character varying(255),
    initial_purse bigint NOT NULL,
    remaining_purse bigint NOT NULL,
    players_count integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auction_teams_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auction_teams_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auction_teams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auction_teams_id_seq OWNED BY public.auction_teams.id;


--
-- Name: auctions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.auctions (
    id bigint NOT NULL,
    organizer_id bigint NOT NULL,
    tournament_id bigint,
    title character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    sport character varying(40) NOT NULL,
    status character varying(30) DEFAULT 'upcoming'::character varying NOT NULL,
    city character varying(100) NOT NULL,
    venue character varying(255),
    starts_at timestamp without time zone NOT NULL,
    team_purse bigint DEFAULT '1000000'::bigint NOT NULL,
    min_squad_size integer DEFAULT 11 NOT NULL,
    max_squad_size integer DEFAULT 18 NOT NULL,
    bid_timer_seconds integer DEFAULT 20 NOT NULL,
    registration_fee integer DEFAULT 0 NOT NULL,
    increment_slabs jsonb,
    current_player_id bigint,
    current_bid bigint,
    leading_team_id bigint,
    timer_ends_at timestamp without time zone,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: auctions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.auctions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: auctions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.auctions_id_seq OWNED BY public.auctions.id;


--
-- Name: cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache (
    key character varying(255) NOT NULL,
    value text NOT NULL,
    expiration integer NOT NULL
);


--
-- Name: cache_locks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cache_locks (
    key character varying(255) NOT NULL,
    owner character varying(255) NOT NULL,
    expiration integer NOT NULL
);


--
-- Name: certificates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.certificates (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    registration_id bigint,
    recipient_name character varying(255) NOT NULL,
    achievement character varying(255) DEFAULT 'Participant'::character varying NOT NULL,
    verification_code character varying(255) NOT NULL,
    issued_at timestamp without time zone NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: certificates_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.certificates_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: certificates_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.certificates_id_seq OWNED BY public.certificates.id;


--
-- Name: courts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.courts (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    name character varying(80) NOT NULL,
    area_label character varying(80),
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: courts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.courts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: courts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.courts_id_seq OWNED BY public.courts.id;


--
-- Name: crew_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.crew_bookings (
    id bigint NOT NULL,
    crew_profile_id bigint NOT NULL,
    organizer_id bigint NOT NULL,
    tournament_id bigint,
    event_date date NOT NULL,
    message text,
    status character varying(30) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: crew_bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.crew_bookings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: crew_bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.crew_bookings_id_seq OWNED BY public.crew_bookings.id;


--
-- Name: crew_profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.crew_profiles (
    id bigint NOT NULL,
    user_id bigint,
    name character varying(255) NOT NULL,
    role character varying(30) NOT NULL,
    sports jsonb NOT NULL,
    city character varying(100) NOT NULL,
    experience_years integer DEFAULT 1 NOT NULL,
    day_rate_inr integer DEFAULT 1500 NOT NULL,
    availability character varying(255) DEFAULT 'Weekends'::character varying NOT NULL,
    contact_phone character varying(30),
    bio text,
    approved boolean DEFAULT false NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    country character varying(80) DEFAULT 'India'::character varying NOT NULL,
    state character varying(100),
    currency character varying(10) DEFAULT 'INR'::character varying NOT NULL,
    fee_per_match integer,
    fee_per_tournament integer,
    negotiable boolean DEFAULT true NOT NULL,
    languages jsonb,
    consent_public boolean DEFAULT false NOT NULL
);


--
-- Name: crew_profiles_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.crew_profiles_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: crew_profiles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.crew_profiles_id_seq OWNED BY public.crew_profiles.id;


--
-- Name: device_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.device_tokens (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    token character varying(512) NOT NULL,
    platform character varying(20) DEFAULT 'android'::character varying NOT NULL,
    device_name character varying(120),
    app_version character varying(40),
    last_seen_at timestamp without time zone,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: device_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.device_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: device_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.device_tokens_id_seq OWNED BY public.device_tokens.id;


--
-- Name: failed_jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.failed_jobs (
    id bigint NOT NULL,
    uuid character varying(255) NOT NULL,
    connection text NOT NULL,
    queue text NOT NULL,
    payload text NOT NULL,
    exception text NOT NULL,
    failed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.failed_jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: failed_jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.failed_jobs_id_seq OWNED BY public.failed_jobs.id;


--
-- Name: faqs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.faqs (
    id bigint NOT NULL,
    category character varying(60) NOT NULL,
    question character varying(255) NOT NULL,
    answer text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: faqs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.faqs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: faqs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.faqs_id_seq OWNED BY public.faqs.id;


--
-- Name: fixture_matches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fixture_matches (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    category_id bigint NOT NULL,
    round_name character varying(60) NOT NULL,
    match_number integer DEFAULT 1 NOT NULL,
    court_name character varying(60),
    scheduled_at timestamp without time zone,
    participant_a_name character varying(255) NOT NULL,
    participant_b_name character varying(255) NOT NULL,
    score_a character varying(60),
    score_b character varying(60),
    score_payload jsonb,
    winner_name character varying(255),
    status character varying(30) DEFAULT 'scheduled'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: fixture_matches_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.fixture_matches_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: fixture_matches_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.fixture_matches_id_seq OWNED BY public.fixture_matches.id;


--
-- Name: inquiries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inquiries (
    id bigint NOT NULL,
    type character varying(20) DEFAULT 'contact'::character varying NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(30),
    organisation character varying(255),
    sport character varying(255),
    message text,
    status character varying(20) DEFAULT 'new'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: inquiries_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.inquiries_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: inquiries_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.inquiries_id_seq OWNED BY public.inquiries.id;


--
-- Name: invitations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.invitations (
    id bigint NOT NULL,
    organisation_id bigint NOT NULL,
    invited_by bigint NOT NULL,
    code character varying(32) NOT NULL,
    role character varying(30) DEFAULT 'member'::character varying NOT NULL,
    expires_at timestamp without time zone,
    max_uses integer,
    uses_count integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: invitations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.invitations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: invitations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.invitations_id_seq OWNED BY public.invitations.id;


--
-- Name: job_batches; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_batches (
    id character varying(255) NOT NULL,
    name character varying(255) NOT NULL,
    total_jobs integer NOT NULL,
    pending_jobs integer NOT NULL,
    failed_jobs integer NOT NULL,
    failed_job_ids text NOT NULL,
    options text,
    cancelled_at integer,
    created_at integer NOT NULL,
    finished_at integer
);


--
-- Name: jobs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.jobs (
    id bigint NOT NULL,
    queue character varying(255) NOT NULL,
    payload text NOT NULL,
    attempts smallint NOT NULL,
    reserved_at integer,
    available_at integer NOT NULL,
    created_at integer NOT NULL
);


--
-- Name: jobs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.jobs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: jobs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.jobs_id_seq OWNED BY public.jobs.id;


--
-- Name: match_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.match_events (
    id bigint NOT NULL,
    match_id bigint NOT NULL,
    seq integer NOT NULL,
    type character varying(40) NOT NULL,
    payload jsonb,
    client_event_id character varying(120) NOT NULL,
    created_by bigint,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: match_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.match_events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: match_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.match_events_id_seq OWNED BY public.match_events.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    type character varying(60) NOT NULL,
    title character varying(160) NOT NULL,
    body text NOT NULL,
    data jsonb,
    read_at timestamp without time zone,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: organisation_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organisation_members (
    id bigint NOT NULL,
    organisation_id bigint NOT NULL,
    user_id bigint NOT NULL,
    role character varying(50) DEFAULT 'member'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: organisation_members_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.organisation_members_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: organisation_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.organisation_members_id_seq OWNED BY public.organisation_members.id;


--
-- Name: organisations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organisations (
    id bigint NOT NULL,
    owner_id bigint NOT NULL,
    name character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    sport_focus character varying(255) DEFAULT 'Multi-Sport'::character varying NOT NULL,
    city character varying(255) NOT NULL,
    description text,
    logo_url character varying(255),
    members_count integer DEFAULT 1 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    type character varying(50) DEFAULT 'club'::character varying NOT NULL,
    sports jsonb,
    banner_url character varying(255),
    contacts jsonb,
    social_links jsonb,
    join_code character varying(20)
);


--
-- Name: organisations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.organisations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: organisations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.organisations_id_seq OWNED BY public.organisations.id;


--
-- Name: overlay_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.overlay_settings (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    cricket_style character varying(30) DEFAULT 'classic'::character varying NOT NULL,
    primary_color character varying(20) DEFAULT '#1D4ED8'::character varying NOT NULL,
    accent_color character varying(20) DEFAULT '#E11D48'::character varying NOT NULL,
    "position" character varying(30) DEFAULT 'bottom-left'::character varying NOT NULL,
    stream_delay_seconds integer DEFAULT 0 NOT NULL,
    sponsors jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    source character varying(30) DEFAULT 'score_ticker'::character varying NOT NULL,
    secondary_color character varying(20) DEFAULT '#0F172A'::character varying NOT NULL,
    text_color character varying(20) DEFAULT '#FFFFFF'::character varying NOT NULL,
    score_color character varying(20) DEFAULT '#38BDF8'::character varying NOT NULL,
    cricket_splash boolean DEFAULT false NOT NULL,
    show_tournament_logo boolean DEFAULT true NOT NULL,
    show_team_logos boolean DEFAULT true NOT NULL,
    show_commentary boolean DEFAULT false NOT NULL,
    show_live_badge boolean DEFAULT true NOT NULL,
    show_powered_by boolean DEFAULT true NOT NULL,
    show_player_intro boolean DEFAULT false NOT NULL
);


--
-- Name: overlay_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.overlay_settings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: overlay_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.overlay_settings_id_seq OWNED BY public.overlay_settings.id;


--
-- Name: password_reset_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.password_reset_tokens (
    email character varying(255) NOT NULL,
    token character varying(255) NOT NULL,
    created_at timestamp without time zone
);


--
-- Name: payments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payments (
    id bigint NOT NULL,
    payable_type character varying(255) NOT NULL,
    payable_id bigint NOT NULL,
    user_id bigint,
    provider character varying(30) DEFAULT 'razorpay'::character varying NOT NULL,
    razorpay_order_id character varying(255) NOT NULL,
    razorpay_payment_id character varying(255),
    razorpay_signature character varying(255),
    amount_paise bigint NOT NULL,
    currency character varying(10) DEFAULT 'INR'::character varying NOT NULL,
    status character varying(30) DEFAULT 'created'::character varying NOT NULL,
    receipt character varying(255),
    payload jsonb,
    verified_at timestamp without time zone,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: payments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payments_id_seq OWNED BY public.payments.id;


--
-- Name: personal_access_tokens; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.personal_access_tokens (
    id bigint NOT NULL,
    tokenable_type character varying(255) NOT NULL,
    tokenable_id bigint NOT NULL,
    name text NOT NULL,
    token character varying(64) NOT NULL,
    abilities text,
    last_used_at timestamp without time zone,
    expires_at timestamp without time zone,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.personal_access_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: personal_access_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.personal_access_tokens_id_seq OWNED BY public.personal_access_tokens.id;


--
-- Name: play_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.play_sessions (
    id bigint NOT NULL,
    host_id bigint NOT NULL,
    title character varying(255) NOT NULL,
    sport character varying(40) NOT NULL,
    city character varying(100) NOT NULL,
    venue character varying(255) NOT NULL,
    starts_at timestamp without time zone NOT NULL,
    max_players integer DEFAULT 12 NOT NULL,
    skill_level character varying(40) DEFAULT 'Open'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: play_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.play_sessions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: play_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.play_sessions_id_seq OWNED BY public.play_sessions.id;


--
-- Name: player_stats; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.player_stats (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    sport character varying(40) NOT NULL,
    matches integer DEFAULT 0 NOT NULL,
    wins integer DEFAULT 0 NOT NULL,
    runs integer DEFAULT 0 NOT NULL,
    wickets integer DEFAULT 0 NOT NULL,
    goals integer DEFAULT 0 NOT NULL,
    extra jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: player_stats_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.player_stats_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: player_stats_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.player_stats_id_seq OWNED BY public.player_stats.id;


--
-- Name: registration_pass_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.registration_pass_types (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    name character varying(80) NOT NULL,
    type character varying(30) DEFAULT 'team'::character varying NOT NULL,
    capacity integer,
    fee integer DEFAULT 0 NOT NULL,
    opens_at timestamp without time zone,
    closes_at timestamp without time zone,
    auto_approve boolean DEFAULT false NOT NULL,
    email_confirmation boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    enabled boolean DEFAULT true NOT NULL,
    fee_text character varying(100),
    includes_food boolean DEFAULT false NOT NULL
);


--
-- Name: registration_pass_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.registration_pass_types_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: registration_pass_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.registration_pass_types_id_seq OWNED BY public.registration_pass_types.id;


--
-- Name: registrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.registrations (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    category_id bigint NOT NULL,
    user_id bigint,
    participant_name character varying(255) NOT NULL,
    partner_name character varying(255),
    team_name character varying(255),
    email character varying(255) NOT NULL,
    phone character varying(30) NOT NULL,
    roster jsonb,
    status character varying(30) DEFAULT 'pending_payment'::character varying NOT NULL,
    payment_status character varying(30) DEFAULT 'unpaid'::character varying NOT NULL,
    amount_inr integer DEFAULT 0 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    pass_type character varying(40) DEFAULT 'team'::character varying NOT NULL,
    pass_code character varying(32),
    checked_in_at timestamp without time zone,
    answers jsonb,
    payment_proof_url character varying(500)
);


--
-- Name: registrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.registrations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: registrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.registrations_id_seq OWNED BY public.registrations.id;


--
-- Name: schedule_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.schedule_settings (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    venue character varying(255),
    match_length_minutes integer DEFAULT 45 NOT NULL,
    parallel_matches integer DEFAULT 2 NOT NULL,
    playing_days jsonb,
    breaks jsonb,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: schedule_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.schedule_settings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schedule_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schedule_settings_id_seq OWNED BY public.schedule_settings.id;


--
-- Name: sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sessions (
    id character varying(255) NOT NULL,
    user_id bigint,
    ip_address character varying(45),
    user_agent text,
    payload text NOT NULL,
    last_activity integer NOT NULL
);


--
-- Name: team_members; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.team_members (
    id bigint NOT NULL,
    team_id bigint NOT NULL,
    name character varying(140) NOT NULL,
    athlete_id character varying(20),
    role character varying(60),
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    user_id bigint
);


--
-- Name: team_members_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.team_members_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: team_members_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.team_members_id_seq OWNED BY public.team_members.id;


--
-- Name: teams; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.teams (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    category_id bigint,
    group_id bigint,
    name character varying(140) NOT NULL,
    short_code character varying(16),
    city_or_club character varying(140),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: teams_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.teams_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: teams_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.teams_id_seq OWNED BY public.teams.id;


--
-- Name: tournament_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tournament_categories (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    name character varying(255) NOT NULL,
    entry_type character varying(20) DEFAULT 'individual'::character varying NOT NULL,
    entry_fee integer DEFAULT 0 NOT NULL,
    max_entries integer,
    age_group character varying(50),
    gender character varying(30),
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: tournament_categories_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tournament_categories_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tournament_categories_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tournament_categories_id_seq OWNED BY public.tournament_categories.id;


--
-- Name: tournament_groups; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tournament_groups (
    id bigint NOT NULL,
    tournament_id bigint NOT NULL,
    category_id bigint,
    name character varying(80) NOT NULL,
    qualifiers_count integer DEFAULT 2 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: tournament_groups_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tournament_groups_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tournament_groups_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tournament_groups_id_seq OWNED BY public.tournament_groups.id;


--
-- Name: tournaments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tournaments (
    id bigint NOT NULL,
    organisation_id bigint NOT NULL,
    created_by bigint NOT NULL,
    title character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    sport character varying(40) NOT NULL,
    format character varying(40) DEFAULT 'knockout'::character varying NOT NULL,
    status character varying(30) DEFAULT 'upcoming'::character varying NOT NULL,
    city character varying(100) NOT NULL,
    venue character varying(255) NOT NULL,
    start_date date NOT NULL,
    end_date date NOT NULL,
    registration_deadline timestamp without time zone,
    description text,
    rules text,
    cover_url character varying(255),
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    accept_registrations boolean DEFAULT true NOT NULL,
    registration_opens_at timestamp without time zone,
    squad_size integer,
    custom_questions jsonb,
    country character varying(80) DEFAULT 'India'::character varying NOT NULL,
    map_url character varying(500),
    currency character varying(10) DEFAULT 'INR'::character varying NOT NULL,
    fee_note character varying(500),
    prize_pool character varying(255),
    payment_method character varying(40) DEFAULT 'free'::character varying NOT NULL,
    payment_notes text,
    rulebook_url character varying(500),
    whatsapp_url character varying(500),
    contact character varying(255),
    posters jsonb,
    auto_approve boolean DEFAULT false NOT NULL,
    email_on_submit boolean DEFAULT true NOT NULL,
    qr_pass_on_approval boolean DEFAULT true NOT NULL,
    email_on_rejection boolean DEFAULT true NOT NULL,
    approval_note text
);


--
-- Name: tournaments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.tournaments_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: tournaments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.tournaments_id_seq OWNED BY public.tournaments.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    email_verified_at timestamp without time zone,
    password character varying(255) NOT NULL,
    remember_token character varying(100),
    created_at timestamp without time zone,
    updated_at timestamp without time zone,
    handle character varying(60),
    athlete_id character varying(20),
    photo_url character varying(255),
    google_id character varying(255)
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: venue_bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.venue_bookings (
    id bigint NOT NULL,
    venue_id bigint NOT NULL,
    user_id bigint,
    court_name character varying(60) NOT NULL,
    booking_date date NOT NULL,
    time_slot character varying(40) NOT NULL,
    amount_inr integer NOT NULL,
    payment_status character varying(30) DEFAULT 'unpaid'::character varying NOT NULL,
    status character varying(30) DEFAULT 'pending'::character varying NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: venue_bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.venue_bookings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: venue_bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.venue_bookings_id_seq OWNED BY public.venue_bookings.id;


--
-- Name: venues; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.venues (
    id bigint NOT NULL,
    organisation_id bigint,
    name character varying(255) NOT NULL,
    city character varying(100) NOT NULL,
    address character varying(255) NOT NULL,
    sports jsonb NOT NULL,
    hourly_rate_inr integer DEFAULT 800 NOT NULL,
    created_at timestamp without time zone,
    updated_at timestamp without time zone
);


--
-- Name: venues_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.venues_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: venues_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.venues_id_seq OWNED BY public.venues.id;


--
-- Name: academies id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.academies ALTER COLUMN id SET DEFAULT nextval('public.academies_id_seq'::regclass);


--
-- Name: auction_bids id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids ALTER COLUMN id SET DEFAULT nextval('public.auction_bids_id_seq'::regclass);


--
-- Name: auction_conductors id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_conductors ALTER COLUMN id SET DEFAULT nextval('public.auction_conductors_id_seq'::regclass);


--
-- Name: auction_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_events ALTER COLUMN id SET DEFAULT nextval('public.auction_events_id_seq'::regclass);


--
-- Name: auction_players id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_players ALTER COLUMN id SET DEFAULT nextval('public.auction_players_id_seq'::regclass);


--
-- Name: auction_teams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_teams ALTER COLUMN id SET DEFAULT nextval('public.auction_teams_id_seq'::regclass);


--
-- Name: auctions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auctions ALTER COLUMN id SET DEFAULT nextval('public.auctions_id_seq'::regclass);


--
-- Name: certificates id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates ALTER COLUMN id SET DEFAULT nextval('public.certificates_id_seq'::regclass);


--
-- Name: courts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts ALTER COLUMN id SET DEFAULT nextval('public.courts_id_seq'::regclass);


--
-- Name: crew_bookings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_bookings ALTER COLUMN id SET DEFAULT nextval('public.crew_bookings_id_seq'::regclass);


--
-- Name: crew_profiles id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_profiles ALTER COLUMN id SET DEFAULT nextval('public.crew_profiles_id_seq'::regclass);


--
-- Name: device_tokens id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_tokens ALTER COLUMN id SET DEFAULT nextval('public.device_tokens_id_seq'::regclass);


--
-- Name: failed_jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs ALTER COLUMN id SET DEFAULT nextval('public.failed_jobs_id_seq'::regclass);


--
-- Name: faqs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faqs ALTER COLUMN id SET DEFAULT nextval('public.faqs_id_seq'::regclass);


--
-- Name: fixture_matches id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fixture_matches ALTER COLUMN id SET DEFAULT nextval('public.fixture_matches_id_seq'::regclass);


--
-- Name: inquiries id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inquiries ALTER COLUMN id SET DEFAULT nextval('public.inquiries_id_seq'::regclass);


--
-- Name: invitations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations ALTER COLUMN id SET DEFAULT nextval('public.invitations_id_seq'::regclass);


--
-- Name: jobs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs ALTER COLUMN id SET DEFAULT nextval('public.jobs_id_seq'::regclass);


--
-- Name: match_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events ALTER COLUMN id SET DEFAULT nextval('public.match_events_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: organisation_members id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisation_members ALTER COLUMN id SET DEFAULT nextval('public.organisation_members_id_seq'::regclass);


--
-- Name: organisations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisations ALTER COLUMN id SET DEFAULT nextval('public.organisations_id_seq'::regclass);


--
-- Name: overlay_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.overlay_settings ALTER COLUMN id SET DEFAULT nextval('public.overlay_settings_id_seq'::regclass);


--
-- Name: payments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments ALTER COLUMN id SET DEFAULT nextval('public.payments_id_seq'::regclass);


--
-- Name: personal_access_tokens id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.personal_access_tokens ALTER COLUMN id SET DEFAULT nextval('public.personal_access_tokens_id_seq'::regclass);


--
-- Name: play_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.play_sessions ALTER COLUMN id SET DEFAULT nextval('public.play_sessions_id_seq'::regclass);


--
-- Name: player_stats id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats ALTER COLUMN id SET DEFAULT nextval('public.player_stats_id_seq'::regclass);


--
-- Name: registration_pass_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_pass_types ALTER COLUMN id SET DEFAULT nextval('public.registration_pass_types_id_seq'::regclass);


--
-- Name: registrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registrations ALTER COLUMN id SET DEFAULT nextval('public.registrations_id_seq'::regclass);


--
-- Name: schedule_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedule_settings ALTER COLUMN id SET DEFAULT nextval('public.schedule_settings_id_seq'::regclass);


--
-- Name: team_members id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_members ALTER COLUMN id SET DEFAULT nextval('public.team_members_id_seq'::regclass);


--
-- Name: teams id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams ALTER COLUMN id SET DEFAULT nextval('public.teams_id_seq'::regclass);


--
-- Name: tournament_categories id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_categories ALTER COLUMN id SET DEFAULT nextval('public.tournament_categories_id_seq'::regclass);


--
-- Name: tournament_groups id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_groups ALTER COLUMN id SET DEFAULT nextval('public.tournament_groups_id_seq'::regclass);


--
-- Name: tournaments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournaments ALTER COLUMN id SET DEFAULT nextval('public.tournaments_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: venue_bookings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venue_bookings ALTER COLUMN id SET DEFAULT nextval('public.venue_bookings_id_seq'::regclass);


--
-- Name: venues id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venues ALTER COLUMN id SET DEFAULT nextval('public.venues_id_seq'::regclass);


--
-- Name: academies academies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.academies
    ADD CONSTRAINT academies_pkey PRIMARY KEY (id);


--
-- Name: auction_bids auction_bids_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_pkey PRIMARY KEY (id);


--
-- Name: auction_conductors auction_conductors_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_conductors
    ADD CONSTRAINT auction_conductors_pkey PRIMARY KEY (id);


--
-- Name: auction_events auction_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_events
    ADD CONSTRAINT auction_events_pkey PRIMARY KEY (id);


--
-- Name: auction_players auction_players_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_players
    ADD CONSTRAINT auction_players_pkey PRIMARY KEY (id);


--
-- Name: auction_teams auction_teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_teams
    ADD CONSTRAINT auction_teams_pkey PRIMARY KEY (id);


--
-- Name: auctions auctions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auctions
    ADD CONSTRAINT auctions_pkey PRIMARY KEY (id);


--
-- Name: cache_locks cache_locks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache_locks
    ADD CONSTRAINT cache_locks_pkey PRIMARY KEY (key);


--
-- Name: cache cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cache
    ADD CONSTRAINT cache_pkey PRIMARY KEY (key);


--
-- Name: certificates certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_pkey PRIMARY KEY (id);


--
-- Name: courts courts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_pkey PRIMARY KEY (id);


--
-- Name: crew_bookings crew_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_bookings
    ADD CONSTRAINT crew_bookings_pkey PRIMARY KEY (id);


--
-- Name: crew_profiles crew_profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_profiles
    ADD CONSTRAINT crew_profiles_pkey PRIMARY KEY (id);


--
-- Name: device_tokens device_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_pkey PRIMARY KEY (id);


--
-- Name: device_tokens device_tokens_token_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_token_key UNIQUE (token);


--
-- Name: failed_jobs failed_jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.failed_jobs
    ADD CONSTRAINT failed_jobs_pkey PRIMARY KEY (id);


--
-- Name: faqs faqs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.faqs
    ADD CONSTRAINT faqs_pkey PRIMARY KEY (id);


--
-- Name: fixture_matches fixture_matches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fixture_matches
    ADD CONSTRAINT fixture_matches_pkey PRIMARY KEY (id);


--
-- Name: inquiries inquiries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inquiries
    ADD CONSTRAINT inquiries_pkey PRIMARY KEY (id);


--
-- Name: invitations invitations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_pkey PRIMARY KEY (id);


--
-- Name: job_batches job_batches_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_batches
    ADD CONSTRAINT job_batches_pkey PRIMARY KEY (id);


--
-- Name: jobs jobs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.jobs
    ADD CONSTRAINT jobs_pkey PRIMARY KEY (id);


--
-- Name: match_events match_events_client_event_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_client_event_id_key UNIQUE (client_event_id);


--
-- Name: match_events match_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: organisation_members organisation_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisation_members
    ADD CONSTRAINT organisation_members_pkey PRIMARY KEY (id);


--
-- Name: organisations organisations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisations
    ADD CONSTRAINT organisations_pkey PRIMARY KEY (id);


--
-- Name: overlay_settings overlay_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.overlay_settings
    ADD CONSTRAINT overlay_settings_pkey PRIMARY KEY (id);


--
-- Name: password_reset_tokens password_reset_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.password_reset_tokens
    ADD CONSTRAINT password_reset_tokens_pkey PRIMARY KEY (email);


--
-- Name: payments payments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_pkey PRIMARY KEY (id);


--
-- Name: personal_access_tokens personal_access_tokens_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.personal_access_tokens
    ADD CONSTRAINT personal_access_tokens_pkey PRIMARY KEY (id);


--
-- Name: play_sessions play_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.play_sessions
    ADD CONSTRAINT play_sessions_pkey PRIMARY KEY (id);


--
-- Name: player_stats player_stats_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_pkey PRIMARY KEY (id);


--
-- Name: player_stats player_stats_user_id_sport_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_user_id_sport_key UNIQUE (user_id, sport);


--
-- Name: registration_pass_types registration_pass_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_pass_types
    ADD CONSTRAINT registration_pass_types_pkey PRIMARY KEY (id);


--
-- Name: registrations registrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_pkey PRIMARY KEY (id);


--
-- Name: schedule_settings schedule_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedule_settings
    ADD CONSTRAINT schedule_settings_pkey PRIMARY KEY (id);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: team_members team_members_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_members
    ADD CONSTRAINT team_members_pkey PRIMARY KEY (id);


--
-- Name: teams teams_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_pkey PRIMARY KEY (id);


--
-- Name: tournament_categories tournament_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_categories
    ADD CONSTRAINT tournament_categories_pkey PRIMARY KEY (id);


--
-- Name: tournament_groups tournament_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_groups
    ADD CONSTRAINT tournament_groups_pkey PRIMARY KEY (id);


--
-- Name: tournaments tournaments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: venue_bookings venue_bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venue_bookings
    ADD CONSTRAINT venue_bookings_pkey PRIMARY KEY (id);


--
-- Name: venues venues_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_pkey PRIMARY KEY (id);


--
-- Name: auction_bids_idempotency_key_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX auction_bids_idempotency_key_key ON public.auction_bids USING btree (idempotency_key);


--
-- Name: auction_conductors_auction_id_user_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX auction_conductors_auction_id_user_id_key ON public.auction_conductors USING btree (auction_id, user_id);


--
-- Name: auctions_slug_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX auctions_slug_key ON public.auctions USING btree (slug);


--
-- Name: certificates_verification_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX certificates_verification_code_key ON public.certificates USING btree (verification_code);


--
-- Name: device_tokens_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX device_tokens_user_id_idx ON public.device_tokens USING btree (user_id);


--
-- Name: failed_jobs_uuid_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX failed_jobs_uuid_key ON public.failed_jobs USING btree (uuid);


--
-- Name: fixture_matches_tourn_updated_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX fixture_matches_tourn_updated_idx ON public.fixture_matches USING btree (tournament_id, updated_at);


--
-- Name: invitations_code_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX invitations_code_key ON public.invitations USING btree (code);


--
-- Name: jobs_queue_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX jobs_queue_idx ON public.jobs USING btree (queue);


--
-- Name: match_events_match_seq_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX match_events_match_seq_idx ON public.match_events USING btree (match_id, seq);


--
-- Name: notifications_user_read_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notifications_user_read_idx ON public.notifications USING btree (user_id, read_at);


--
-- Name: organisation_members_organisation_id_user_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX organisation_members_organisation_id_user_id_key ON public.organisation_members USING btree (organisation_id, user_id);


--
-- Name: organisations_join_code_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX organisations_join_code_unique ON public.organisations USING btree (join_code);


--
-- Name: organisations_slug_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX organisations_slug_key ON public.organisations USING btree (slug);


--
-- Name: overlay_settings_tournament_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX overlay_settings_tournament_id_key ON public.overlay_settings USING btree (tournament_id);


--
-- Name: pat_tokenable_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX pat_tokenable_idx ON public.personal_access_tokens USING btree (tokenable_type, tokenable_id);


--
-- Name: payments_payable_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_payable_idx ON public.payments USING btree (payable_type, payable_id);


--
-- Name: payments_razorpay_order_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX payments_razorpay_order_id_key ON public.payments USING btree (razorpay_order_id);


--
-- Name: payments_rzp_pay_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX payments_rzp_pay_idx ON public.payments USING btree (razorpay_payment_id);


--
-- Name: personal_access_tokens_token_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX personal_access_tokens_token_key ON public.personal_access_tokens USING btree (token);


--
-- Name: registrations_pass_code_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX registrations_pass_code_unique ON public.registrations USING btree (pass_code);


--
-- Name: registrations_user_updated_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX registrations_user_updated_idx ON public.registrations USING btree (user_id, updated_at);


--
-- Name: schedule_settings_tournament_id_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX schedule_settings_tournament_id_key ON public.schedule_settings USING btree (tournament_id);


--
-- Name: sessions_last_activity_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_last_activity_idx ON public.sessions USING btree (last_activity);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX sessions_user_id_idx ON public.sessions USING btree (user_id);


--
-- Name: tournaments_city_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tournaments_city_idx ON public.tournaments USING btree (city);


--
-- Name: tournaments_org_updated_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tournaments_org_updated_idx ON public.tournaments USING btree (organisation_id, updated_at);


--
-- Name: tournaments_slug_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX tournaments_slug_key ON public.tournaments USING btree (slug);


--
-- Name: tournaments_sport_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tournaments_sport_idx ON public.tournaments USING btree (sport);


--
-- Name: tournaments_status_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX tournaments_status_idx ON public.tournaments USING btree (status);


--
-- Name: users_athlete_id_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_athlete_id_unique ON public.users USING btree (athlete_id);


--
-- Name: users_email_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_email_key ON public.users USING btree (email);


--
-- Name: users_google_id_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_google_id_unique ON public.users USING btree (google_id);


--
-- Name: users_handle_unique; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX users_handle_unique ON public.users USING btree (handle);


--
-- Name: academies academies_organisation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.academies
    ADD CONSTRAINT academies_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES public.organisations(id) ON DELETE CASCADE;


--
-- Name: auction_bids auction_bids_auction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_auction_id_fkey FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE;


--
-- Name: auction_bids auction_bids_auction_player_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_auction_player_id_fkey FOREIGN KEY (auction_player_id) REFERENCES public.auction_players(id) ON DELETE CASCADE;


--
-- Name: auction_bids auction_bids_auction_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_auction_team_id_fkey FOREIGN KEY (auction_team_id) REFERENCES public.auction_teams(id) ON DELETE CASCADE;


--
-- Name: auction_bids auction_bids_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_bids
    ADD CONSTRAINT auction_bids_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: auction_conductors auction_conductors_auction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_conductors
    ADD CONSTRAINT auction_conductors_auction_id_fkey FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE;


--
-- Name: auction_conductors auction_conductors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_conductors
    ADD CONSTRAINT auction_conductors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: auction_events auction_events_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_events
    ADD CONSTRAINT auction_events_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: auction_events auction_events_auction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_events
    ADD CONSTRAINT auction_events_auction_id_fkey FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE;


--
-- Name: auction_players auction_players_auction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_players
    ADD CONSTRAINT auction_players_auction_id_fkey FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE;


--
-- Name: auction_players auction_players_sold_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_players
    ADD CONSTRAINT auction_players_sold_team_id_fkey FOREIGN KEY (sold_team_id) REFERENCES public.auction_teams(id) ON DELETE SET NULL;


--
-- Name: auction_players auction_players_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_players
    ADD CONSTRAINT auction_players_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: auction_teams auction_teams_auction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_teams
    ADD CONSTRAINT auction_teams_auction_id_fkey FOREIGN KEY (auction_id) REFERENCES public.auctions(id) ON DELETE CASCADE;


--
-- Name: auction_teams auction_teams_owner_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auction_teams
    ADD CONSTRAINT auction_teams_owner_user_id_fkey FOREIGN KEY (owner_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: auctions auctions_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auctions
    ADD CONSTRAINT auctions_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: auctions auctions_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.auctions
    ADD CONSTRAINT auctions_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: certificates certificates_registration_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_registration_id_fkey FOREIGN KEY (registration_id) REFERENCES public.registrations(id) ON DELETE SET NULL;


--
-- Name: certificates certificates_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.certificates
    ADD CONSTRAINT certificates_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: courts courts_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.courts
    ADD CONSTRAINT courts_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: crew_bookings crew_bookings_crew_profile_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_bookings
    ADD CONSTRAINT crew_bookings_crew_profile_id_fkey FOREIGN KEY (crew_profile_id) REFERENCES public.crew_profiles(id) ON DELETE CASCADE;


--
-- Name: crew_bookings crew_bookings_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_bookings
    ADD CONSTRAINT crew_bookings_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: crew_bookings crew_bookings_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_bookings
    ADD CONSTRAINT crew_bookings_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE SET NULL;


--
-- Name: crew_profiles crew_profiles_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.crew_profiles
    ADD CONSTRAINT crew_profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: device_tokens device_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.device_tokens
    ADD CONSTRAINT device_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: fixture_matches fixture_matches_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fixture_matches
    ADD CONSTRAINT fixture_matches_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.tournament_categories(id) ON DELETE CASCADE;


--
-- Name: fixture_matches fixture_matches_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fixture_matches
    ADD CONSTRAINT fixture_matches_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: invitations invitations_invited_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: invitations invitations_organisation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.invitations
    ADD CONSTRAINT invitations_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES public.organisations(id) ON DELETE CASCADE;


--
-- Name: match_events match_events_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: match_events match_events_match_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.match_events
    ADD CONSTRAINT match_events_match_id_fkey FOREIGN KEY (match_id) REFERENCES public.fixture_matches(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: organisation_members organisation_members_organisation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisation_members
    ADD CONSTRAINT organisation_members_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES public.organisations(id) ON DELETE CASCADE;


--
-- Name: organisation_members organisation_members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisation_members
    ADD CONSTRAINT organisation_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: organisations organisations_owner_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organisations
    ADD CONSTRAINT organisations_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: overlay_settings overlay_settings_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.overlay_settings
    ADD CONSTRAINT overlay_settings_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: payments payments_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payments
    ADD CONSTRAINT payments_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: play_sessions play_sessions_host_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.play_sessions
    ADD CONSTRAINT play_sessions_host_id_fkey FOREIGN KEY (host_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: player_stats player_stats_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.player_stats
    ADD CONSTRAINT player_stats_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: registration_pass_types registration_pass_types_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registration_pass_types
    ADD CONSTRAINT registration_pass_types_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: registrations registrations_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.tournament_categories(id) ON DELETE CASCADE;


--
-- Name: registrations registrations_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: registrations registrations_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.registrations
    ADD CONSTRAINT registrations_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: schedule_settings schedule_settings_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schedule_settings
    ADD CONSTRAINT schedule_settings_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: team_members team_members_team_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_members
    ADD CONSTRAINT team_members_team_id_fkey FOREIGN KEY (team_id) REFERENCES public.teams(id) ON DELETE CASCADE;


--
-- Name: team_members team_members_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.team_members
    ADD CONSTRAINT team_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: teams teams_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.tournament_categories(id) ON DELETE SET NULL;


--
-- Name: teams teams_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_group_id_fkey FOREIGN KEY (group_id) REFERENCES public.tournament_groups(id) ON DELETE SET NULL;


--
-- Name: teams teams_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.teams
    ADD CONSTRAINT teams_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_categories tournament_categories_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_categories
    ADD CONSTRAINT tournament_categories_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournament_groups tournament_groups_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_groups
    ADD CONSTRAINT tournament_groups_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.tournament_categories(id) ON DELETE SET NULL;


--
-- Name: tournament_groups tournament_groups_tournament_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournament_groups
    ADD CONSTRAINT tournament_groups_tournament_id_fkey FOREIGN KEY (tournament_id) REFERENCES public.tournaments(id) ON DELETE CASCADE;


--
-- Name: tournaments tournaments_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: tournaments tournaments_organisation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tournaments
    ADD CONSTRAINT tournaments_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES public.organisations(id) ON DELETE CASCADE;


--
-- Name: venue_bookings venue_bookings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venue_bookings
    ADD CONSTRAINT venue_bookings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: venue_bookings venue_bookings_venue_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venue_bookings
    ADD CONSTRAINT venue_bookings_venue_id_fkey FOREIGN KEY (venue_id) REFERENCES public.venues(id) ON DELETE CASCADE;


--
-- Name: venues venues_organisation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.venues
    ADD CONSTRAINT venues_organisation_id_fkey FOREIGN KEY (organisation_id) REFERENCES public.organisations(id) ON DELETE SET NULL;


--
-- PostgreSQL database dump complete
--

\unrestrict 8WWSpiTcV2sga6moetGmL0X3Cy3EGrvVQqB3Pn5P3fKLAYZoLcXBLi53kdsjegV

