export type SportSlug =
  | 'cricket'
  | 'badminton'
  | 'football'
  | 'tennis'
  | 'pickleball'
  | 'table-tennis'
  | 'squash'
  | 'kabaddi'
  | 'padel'
  | 'carrom'
  | 'volleyball'
  | 'basketball'
  | 'chess'
  | 'race-sports';

export type TournamentStatus = 'live' | 'upcoming' | 'recent' | 'completed' | 'draft';
export type TournamentFormat = 'knockout' | 'round_robin' | 'group_knockout';

export interface Organisation {
  id: number;
  name: string;
  slug: string;
  sport_focus: string;
  city: string;
  description: string | null;
  logo_url: string | null;
  members_count: number;
  tournaments_count?: number;
  is_following?: boolean;
}

export interface TournamentCategory {
  id: number;
  tournament_id: number;
  name: string;
  entry_type: 'individual' | 'doubles' | 'team';
  entry_fee: number; // INR
  max_entries: number | null;
  entries_count?: number;
  age_group?: string | null;
  gender?: string | null;
}

export interface Tournament {
  id: number;
  organisation_id: number;
  organisation?: Organisation;
  title: string;
  slug: string;
  sport: SportSlug;
  format: TournamentFormat;
  status: TournamentStatus;
  city: string;
  venue: string;
  start_date: string;
  end_date: string;
  registration_deadline: string | null;
  description: string | null;
  rules: string | null;
  cover_url: string | null;
  categories?: TournamentCategory[];
  min_fee?: number;
  max_fee?: number;
  categories_count?: number;
}

export interface FixtureMatch {
  id: number;
  tournament_id: number;
  category_id: number;
  round_name: string;
  match_number: number;
  court_name: string | null;
  scheduled_at: string | null;
  participant_a_name: string;
  participant_b_name: string;
  score_a: string | null;
  score_b: string | null;
  score_payload?: Record<string, unknown> | null;
  winner_name: string | null;
  status: 'scheduled' | 'live' | 'completed';
}

export interface CrewProfile {
  id: number;
  user_id: number;
  name: string;
  role: 'scorer' | 'umpire' | 'commentator' | 'streamer';
  sports: string[];
  city: string;
  experience_years: number;
  day_rate_inr: number;
  availability: string;
  bio: string | null;
  approved: boolean;
}

export interface Auction {
  id: number;
  title: string;
  slug: string;
  sport: SportSlug;
  status: 'live' | 'upcoming' | 'completed' | 'paused';
  city: string;
  venue: string | null;
  starts_at: string;
  team_purse: number;
  min_squad_size: number;
  max_squad_size: number;
  bid_timer_seconds: number;
  registration_fee: number;
  tournament_id: number | null;
  teams?: AuctionTeam[];
  current_player?: AuctionPlayer | null;
  current_bid?: number | null;
  leading_team_id?: number | null;
}

export interface AuctionTeam {
  id: number;
  auction_id: number;
  name: string;
  short_code: string;
  color_hex: string;
  logo_url: string | null;
  initial_purse: number;
  remaining_purse: number;
  players_count: number;
  max_bid_possible?: number;
}

export interface AuctionPlayer {
  id: number;
  auction_id: number;
  name: string;
  photo_url: string | null;
  role: string;
  city: string | null;
  age: number | null;
  category_set: string;
  base_price: number;
  sold_price: number | null;
  sold_team_id: number | null;
  status: 'pending' | 'live' | 'sold' | 'unsold' | 'retained';
  stats?: Record<string, string | number> | null;
}

export interface RazorpayOrderResponse {
  order_id: string;
  amount_paise: number;
  currency: 'INR';
  key_id: string;
  payment_id: number;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export interface ApiClientOptions {
  baseUrl: string;
  getToken?: () => string | null | Promise<string | null>;
}

export function createApiClient(options: ApiClientOptions) {
  async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = options.getToken ? await options.getToken() : null;
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`${options.baseUrl.replace(/\/$/, '')}${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.message || `API error ${res.status}`);
    }
    return res.json() as Promise<T>;
  }

  return {
    get: <T>(path: string) => request<T>(path, { method: 'GET' }),
    post: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    patch: <T>(path: string, body?: unknown) =>
      request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
    del: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  };
}
