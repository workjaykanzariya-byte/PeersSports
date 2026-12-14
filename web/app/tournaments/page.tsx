'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Search, Gavel } from 'lucide-react';
import { api } from '@/lib/api/client';
import type { Auction, Tournament } from '@/lib/api/types';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry, LoadingCards } from '@/components/ui/StateViews';

const STATUS_TABS = [
  { key: 'all', label: 'All' },
  { key: 'live', label: 'Live' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'completed', label: 'Completed' },
  { key: 'play_days', label: 'Play days' },
];

const SPORTS = [
  { slug: 'cricket', label: 'Cricket' },
  { slug: 'badminton', label: 'Badminton' },
  { slug: 'football', label: 'Football' },
  { slug: 'tennis', label: 'Tennis' },
  { slug: 'pickleball', label: 'Pickleball' },
  { slug: 'table-tennis', label: 'Table Tennis' },
  { slug: 'squash', label: 'Squash' },
  { slug: 'kabaddi', label: 'Kabaddi' },
  { slug: 'padel', label: 'Padel' },
  { slug: 'carrom', label: 'Carrom' },
  { slug: 'volleyball', label: 'Volleyball' },
  { slug: 'basketball', label: 'Basketball' },
  { slug: 'chess', label: 'Chess' },
  { slug: 'race-sports', label: 'Race Sports' },
];

export default function TournamentsPage() {
  const [mode, setMode] = useState<'tournaments' | 'auctions'>('tournaments');
  const [status, setStatus] = useState('all');
  const [sport, setSport] = useState('');
  const [venue, setVenue] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('date');

  const tournamentsQuery = useQuery({
    queryKey: ['tournaments', status, sport, venue, q, sort],
    enabled: mode === 'tournaments',
    queryFn: () => {
      const params = new URLSearchParams();
      if (status !== 'all') params.set('status', status);
      if (sport) params.set('sport', sport);
      if (venue) params.set('venue', venue);
      if (q) params.set('q', q);
      params.set('sort', sort);
      return api.get<{ data: Tournament[] }>(`/tournaments?${params.toString()}`);
    },
  });

  const auctionsQuery = useQuery({
    queryKey: ['auctions', status, sport],
    enabled: mode === 'auctions',
    queryFn: () => {
      const params = new URLSearchParams();
      if (status === 'live' || status === 'upcoming' || status === 'completed') {
        params.set('status', status);
      }
      if (sport) params.set('sport', sport);
      return api.get<{ data: Auction[] }>(`/auctions?${params.toString()}`);
    },
  });

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="shell space-y-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="brand-pill">Explore Events</span>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Tournaments &amp; Player Auctions
            </h1>
            <p className="mt-1 text-sm text-[#64748B]">
              Discover live, upcoming, and completed events across 14 sports on Peers Sports.
            </p>
          </div>
          <div className="inline-flex rounded-full border border-[#DDE3EE] bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setMode('tournaments')}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                mode === 'tournaments'
                  ? 'bg-gradient-to-r from-[#1D4ED8] to-[#E11D48] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Tournaments
            </button>
            <button
              type="button"
              onClick={() => setMode('auctions')}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                mode === 'auctions'
                  ? 'bg-gradient-to-r from-[#1D4ED8] to-[#E11D48] text-white'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              Auctions
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-4 shadow-sm space-y-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setStatus(t.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  status === t.key ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <label htmlFor="t-search" className="sr-only">Search tournaments</label>
              <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
              <input
                id="t-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search title or city..."
                className="h-11 w-full rounded-xl border border-[#8190A7] bg-white pl-10 pr-4 text-sm text-[#0F172A]"
              />
            </div>

            <div>
              <label htmlFor="t-sport" className="sr-only">Sport filter</label>
              <select
                id="t-sport"
                value={sport}
                onChange={(e) => setSport(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm text-[#0F172A]"
              >
                <option value="">All 14 Sports</option>
                {SPORTS.map((s) => (
                  <option key={s.slug} value={s.slug}>{s.label}</option>
                ))}
              </select>
            </div>

            {mode === 'tournaments' && (
              <>
                <div>
                  <label htmlFor="t-venue" className="sr-only">Venue filter</label>
                  <input
                    id="t-venue"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Filter by venue..."
                    className="h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm text-[#0F172A]"
                  />
                </div>
                <div>
                  <label htmlFor="t-sort" className="sr-only">Sort</label>
                  <select
                    id="t-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm text-[#0F172A]"
                  >
                    <option value="date">Sort: Date</option>
                    <option value="popular">Sort: Popular</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </div>

        {mode === 'tournaments' ? (
          tournamentsQuery.isLoading ? (
            <LoadingCards count={6} />
          ) : tournamentsQuery.isError ? (
            <ErrorRetry message="Could not load tournaments." onRetry={() => tournamentsQuery.refetch()} />
          ) : (tournamentsQuery.data?.data?.length ?? 0) === 0 ? (
            <EmptyState
              title="No tournaments match your filters"
              description="Try clearing a filter or create a new tournament."
              ctaLabel="Create Tournament"
              ctaHref="/publish/tournament"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {tournamentsQuery.data!.data.map((t) => {
                const fees = (t.categories ?? []).map((c) => c.entry_fee);
                const minFee = fees.length ? Math.min(...fees) : 0;
                const maxFee = fees.length ? Math.max(...fees) : 0;
                return (
                  <div
                    key={t.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-md"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                          {t.sport}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold uppercase text-[#0F172A]">
                          {t.status}
                        </span>
                      </div>

                      <Link href={`/tournaments/${t.slug}`}>
                        <h2 className="mt-4 text-lg font-semibold text-[#0F172A] hover:text-[#1D4ED8]">
                          {t.title}
                        </h2>
                      </Link>
                      {t.organisation && (
                        <p className="mt-1 text-xs font-medium text-[#64748B]">by {t.organisation.name}</p>
                      )}

                      <div className="mt-4 space-y-2 text-sm text-[#64748B]">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 shrink-0" />
                          <span>{new Date(t.start_date).toLocaleDateString('en-IN')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0" />
                          <span className="truncate">{t.venue}, {t.city}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-4">
                      <div className="text-xs text-[#64748B]">
                        <div>{t.categories?.length ?? 0} categories</div>
                        <div className="font-semibold text-[#0F172A]">
                          {minFee === 0 && maxFee === 0 ? 'Free' : minFee === maxFee ? `₹${minFee}` : `₹${minFee} – ₹${maxFee}`}
                        </div>
                      </div>
                      <GalaxyButton href={`/tournaments/${t.slug}`} variant="gradient" size="sm">
                        View Event
                      </GalaxyButton>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : auctionsQuery.isLoading ? (
          <LoadingCards count={3} />
        ) : auctionsQuery.isError ? (
          <ErrorRetry message="Could not load auctions." onRetry={() => auctionsQuery.refetch()} />
        ) : (auctionsQuery.data?.data?.length ?? 0) === 0 ? (
          <EmptyState title="No auctions found" />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {auctionsQuery.data!.data.map((a) => (
              <div key={a.id} className="flex flex-col justify-between rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                      <Gavel className="h-3.5 w-3.5" /> {a.sport}
                    </span>
                    <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-[#E11D48]">
                      {a.status}
                    </span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">{a.title}</h2>
                  <p className="mt-1 text-sm text-[#64748B]">
                    {a.city} · Purse ₹{a.team_purse.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
                  <GalaxyButton href={`/auctions/${a.slug}`} variant="gradient" size="sm" className="w-full">
                    Open Auction Room
                  </GalaxyButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
