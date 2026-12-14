'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Share2, Settings } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry } from '@/components/ui/StateViews';
import type { Tournament } from '@/lib/api/types';

const TABS = [
  'Overview',
  'Teams or Players',
  'Events',
  'Draws',
  'Matches',
  'Standings',
  'Winners',
] as const;

export default function TournamentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [copied, setCopied] = useState(false);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tournament', slug],
    queryFn: () =>
      api.get<{
        data: Tournament & {
          fixtures?: any[];
          registrations?: any[];
          my_role?: string | null;
          prize_pool?: string | null;
          whatsapp_url?: string | null;
          rulebook_url?: string | null;
          payment_method?: string;
          accept_registrations?: boolean;
        };
      }>(`/tournaments/${slug}`),
  });

  const tournament = data?.data;

  if (isLoading) return <div className="shell py-12"><div className="h-64 animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError) return <div className="shell py-12"><ErrorRetry message="Could not load tournament." onRetry={() => refetch()} /></div>;
  if (!tournament) return <div className="shell py-12"><EmptyState title="Tournament not found" ctaLabel="Browse Tournaments" ctaHref="/tournaments" /></div>;

  const isStaff = tournament.my_role && ['owner', 'admin', 'moderator', 'scorer'].includes(tournament.my_role);
  const completedMatches = (tournament.fixtures ?? []).filter((m) => m.status === 'completed');

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-14">
      <section className="bg-[#050B17] py-12 text-white">
        <div className="shell flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              {tournament.sport} · {tournament.format.replace('_', ' ')} · {tournament.status}
            </span>
            <h1 className="text-2xl font-semibold sm:text-4xl">{tournament.title}</h1>
            <div className="flex flex-wrap gap-4 text-sm text-[#CBD5E1]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#38BDF8]" />
                {new Date(tournament.start_date).toLocaleDateString('en-IN')} –{' '}
                {new Date(tournament.end_date).toLocaleDateString('en-IN')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#FB7185]" />
                {tournament.venue}, {tournament.city}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold hover:bg-white/10"
            >
              <Share2 className="h-4 w-4" /> {copied ? 'Link Copied' : 'Share'}
            </button>
            {isStaff && (
              <Link
                href={`/tournaments/${tournament.slug}/manage`}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 text-xs font-semibold hover:bg-white/20"
              >
                <Settings className="h-4 w-4" /> Organiser Desk
              </Link>
            )}
            {tournament.accept_registrations !== false && (
              <GalaxyButton href={`/tournaments/${tournament.slug}/register`} variant="gradient" size="sm">
                Register Now
              </GalaxyButton>
            )}
          </div>
        </div>
      </section>

      <div className="shell mt-8 space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`rounded-full px-4 py-1.5 text-xs sm:text-sm font-medium transition ${
                tab === t
                  ? 'bg-[#0F172A] text-white'
                  : 'bg-white text-[#64748B] border border-[#DDE3EE] hover:text-[#0F172A]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
          {tab === 'Overview' && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-[#0F172A]">Overview</h2>
              <p className="text-sm leading-relaxed text-[#64748B]">{tournament.description}</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
                {tournament.prize_pool && (
                  <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#DDE3EE]">
                    <div className="text-xs text-[#64748B]">Prize Pool</div>
                    <div className="font-semibold text-[#0F172A]">{tournament.prize_pool}</div>
                  </div>
                )}
                <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#DDE3EE]">
                  <div className="text-xs text-[#64748B]">Payment Method</div>
                  <div className="font-semibold uppercase text-[#1D4ED8]">{tournament.payment_method || 'free'}</div>
                </div>
                {tournament.organisation && (
                  <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#DDE3EE]">
                    <div className="text-xs text-[#64748B]">Organiser</div>
                    <Link href={`/c/${tournament.organisation.slug}`} className="font-semibold text-[#1D4ED8] hover:underline">
                      {tournament.organisation.name}
                    </Link>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                {tournament.rulebook_url && (
                  <a href={tournament.rulebook_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[#1D4ED8] hover:underline">
                    Download Rulebook PDF →
                  </a>
                )}
                {tournament.whatsapp_url && (
                  <a href={tournament.whatsapp_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-emerald-700 hover:underline">
                    Join WhatsApp Group →
                  </a>
                )}
              </div>
            </div>
          )}

          {tab === 'Teams or Players' && (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-[#0F172A]">Confirmed Entries</h2>
              {(tournament.registrations ?? []).length === 0 ? (
                <p className="text-sm text-[#64748B]">No confirmed participants yet.</p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {tournament.registrations!.map((r) => (
                    <div key={r.id} className="rounded-xl border border-[#DDE3EE] p-4 text-sm">
                      <div className="font-semibold text-[#0F172A]">{r.team_name || r.participant_name}</div>
                      {r.partner_name && <div className="text-xs text-[#64748B]">Partner: {r.partner_name}</div>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'Events' && (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-[#0F172A]">Categories &amp; Entry Fees</h2>
              {(tournament.categories ?? []).map((cat) => (
                <div key={cat.id} className="flex items-center justify-between rounded-xl border border-[#DDE3EE] p-4">
                  <div>
                    <div className="font-semibold text-[#0F172A]">{cat.name}</div>
                    <div className="text-xs uppercase text-[#64748B]">{cat.entry_type}</div>
                  </div>
                  <div className="text-base font-semibold text-[#1D4ED8]">
                    {cat.entry_fee === 0 ? 'Free' : `₹${cat.entry_fee}`}
                  </div>
                </div>
              ))}
            </div>
          )}

          {(tab === 'Draws' || tab === 'Matches') && (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-[#0F172A]">{tab}</h2>
              {(tournament.fixtures ?? []).length === 0 ? (
                <p className="text-sm text-[#64748B]">Draws and matches have not been published yet.</p>
              ) : (
                tournament.fixtures!.map((m) => (
                  <div key={m.id} className="rounded-xl border border-[#DDE3EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase text-[#1D4ED8]">
                        {m.round_name} · {m.court_name || 'Court 1'}
                      </div>
                      <div className="font-semibold text-[#0F172A]">
                        {m.participant_a_name} vs {m.participant_b_name}
                      </div>
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A]">
                      {m.score_a ? `${m.score_a} | ${m.score_b}` : m.status.toUpperCase()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'Standings' && (
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-[#0F172A]">Standings</h2>
              <p className="text-sm text-[#64748B]">
                Live standings update automatically as matches are scored in the Peers Sports mobile app.
              </p>
            </div>
          )}

          {tab === 'Winners' && (
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-[#0F172A]">Winners</h2>
              {completedMatches.filter((m) => m.winner_name).length === 0 ? (
                <p className="text-sm text-[#64748B]">Winners will be listed once finals are completed.</p>
              ) : (
                completedMatches
                  .filter((m) => m.winner_name)
                  .map((m) => (
                    <div key={m.id} className="rounded-xl border border-[#DDE3EE] p-4 text-sm">
                      <span className="font-semibold text-[#1D4ED8]">{m.round_name}:</span>{' '}
                      <span className="font-semibold text-[#0F172A]">{m.winner_name}</span>
                    </div>
                  ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
