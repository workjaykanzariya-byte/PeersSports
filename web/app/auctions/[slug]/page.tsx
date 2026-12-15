'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Gavel, Pause, Play, RotateCcw, Sparkles, Check, X, Tv } from 'lucide-react';
import { api } from '@/lib/api/client';
import { getEcho } from '@/lib/echo/client';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { SITE } from '@/lib/data/site';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry } from '@/components/ui/StateViews';
import type { Auction, AuctionPlayer, AuctionTeam, RazorpayOrderResponse } from '@/lib/api/types';

type RoleTab = 'viewer' | 'owner' | 'auctioneer' | 'register' | 'results' | 'config';

export default function AuctionRoomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [roleTab, setRoleTab] = useState<RoleTab>('viewer');
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [wheelWinner, setWheelWinner] = useState<string | null>(null);

  // Player registration form
  const [pName, setPName] = useState('');
  const [pRole, setPRole] = useState('All-Rounder');
  const [pCity, setPCity] = useState('');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['auction-room', slug],
    retry: false,
    queryFn: () =>
      api.get<{
        data: Auction & {
          teams: (AuctionTeam & { players?: AuctionPlayer[] })[];
          players: AuctionPlayer[];
          events?: { id: number; event_type: string; payload: any; created_at: string }[];
          permissions?: { can_control: boolean; is_team_owner: boolean; owned_team_ids: number[] };
        };
      }>(`/auctions/${slug}`),
  });

  const auction = data?.data;

  useEffect(() => {
    if (!auction?.id) return;
    const echo = getEcho();
    if (!echo) return;

    const channel = echo.channel(`auction.${auction.id}`);
    channel.listen('.auction.updated', () => {
      refetch();
    });

    return () => {
      echo.leaveChannel(`auction.${auction.id}`);
    };
  }, [auction?.id, refetch]);

  if (isLoading) {
    return (
      <div className="shell py-16">
        <div className="h-80 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (isError && !(error as any)?.message?.toLowerCase().includes('not found')) {
    return (
      <div className="shell max-w-xl py-16">
        <ErrorRetry message="Could not load auction room." onRetry={() => refetch()} />
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="shell max-w-xl py-16">
        <EmptyState title="Auction not found" ctaLabel="Browse Auctions" ctaHref="/auctions" />
      </div>
    );
  }

  const activeTeamId = selectedTeamId ?? auction.teams[0]?.id;
  const leadingTeam = auction.teams.find((t) => t.id === auction.leading_team_id);

  async function runAction(fn: () => Promise<unknown>, okMsg?: string) {
    setFeedback(null);
    try {
      await fn();
      if (okMsg) setFeedback(okMsg);
      await refetch();
    } catch (e: any) {
      setFeedback(e?.message || 'Action failed (make sure you are signed in).');
    }
  }

  async function handlePlayerRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!auction) return;
    setFeedback(null);
    try {
      const res = await api.post<{ data: { id: number }; requires_payment: boolean }>(
        `/auctions/${auction.slug}/players/register`,
        { name: pName, role: pRole, city: pCity }
      );
      if (!res.requires_payment) {
        setFeedback('Player registered for auction!');
        refetch();
        return;
      }
      const order = await api.post<RazorpayOrderResponse>('/payments/razorpay/order', {
        payable_type: 'auction_player',
        payable_id: res.data.id,
      });
      await openRazorpayCheckout({
        key: order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amountPaise: order.amount_paise,
        currency: order.currency,
        orderId: order.order_id,
        name: SITE.name,
        description: `${auction.title} — Player Registration`,
        onSuccess: async (rzp) => {
          await api.post('/payments/razorpay/verify', rzp);
          setFeedback('Player registration fee paid & confirmed!');
          refetch();
        },
      });
    } catch (err: any) {
      setFeedback(err?.message || 'Registration error.');
    }
  }

  function spinTieBreaker() {
    if (!auction || auction.teams.length === 0) return;
    const pick = auction.teams[Math.floor(Math.random() * auction.teams.length)];
    setWheelWinner(pick.name);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      <section className="bg-[#050B17] py-10 text-white">
        <div className="shell flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              <Gavel className="h-4 w-4" />
              {auction.sport} · {auction.status} · Virtual Purse Only
            </div>
            <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">{auction.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/overlays/auction/${auction.slug}`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-xs font-semibold hover:bg-white/10"
            >
              <Tv className="h-4 w-4" /> OBS Broadcast Overlay
            </Link>
            {(['viewer', 'owner', 'auctioneer', 'register', 'results', 'config'] as RoleTab[])
              .filter((t) => {
                if (t === 'auctioneer' || t === 'config') return Boolean(auction.permissions?.can_control);
                if (t === 'owner') return Boolean(auction.permissions?.is_team_owner || auction.permissions?.can_control);
                return true;
              })
              .map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setRoleTab(t)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold uppercase transition ${
                  roleTab === t
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#E11D48] text-white'
                    : 'bg-white/10 text-[#CBD5E1] hover:text-white'
                }`}
              >
                {t === 'register'
                  ? 'Player Entry'
                  : t === 'auctioneer'
                    ? 'Setup & Run'
                    : t === 'results'
                      ? 'Results'
                      : t === 'config'
                        ? 'Config & Conductors'
                        : t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="shell mt-8 space-y-8">
        {feedback && (
          <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 px-4 py-3 text-sm text-[#0F172A]">
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="brand-pill">On the Block</span>
                <span className="text-xs font-medium text-[#64748B]">
                  Timer: {auction.bid_timer_seconds}s
                </span>
              </div>

              {auction.current_player ? (
                <div className="mt-6 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#E11D48]">
                      {auction.current_player.category_set}
                    </div>
                    <h2 className="mt-1 text-3xl font-semibold text-[#0F172A]">
                      {auction.current_player.name}
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B]">
                      {auction.current_player.role} · {auction.current_player.city || auction.city}
                    </p>
                    <p className="mt-3 text-sm text-[#0F172A]">
                      Base Price:{' '}
                      <strong>₹{auction.current_player.base_price.toLocaleString('en-IN')}</strong>
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DDE3EE] bg-[#F8FAFC] p-5 text-center min-w-[200px]">
                    <div className="text-xs font-semibold uppercase text-[#64748B]">Current Bid</div>
                    <div className="mt-1 text-3xl font-semibold brand-gradient-text">
                      ₹{(auction.current_bid ?? auction.current_player.base_price).toLocaleString('en-IN')}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#0F172A]">
                      {leadingTeam ? `Leading: ${leadingTeam.name}` : 'Opening Bid'}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-6 text-sm text-[#64748B]">
                  No active player on the block. Auctioneer can bring the next player up.
                </div>
              )}

              {roleTab === 'owner' && auction.current_player && (
                <div className="mt-6 border-t border-[#E2E8F0] pt-6 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <select
                      value={activeTeamId ?? ''}
                      onChange={(e) => setSelectedTeamId(Number(e.target.value))}
                      className="h-12 rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
                    >
                      {auction.teams.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} (Purse: ₹{t.remaining_purse.toLocaleString('en-IN')})
                        </option>
                      ))}
                    </select>
                    <GalaxyButton
                      variant="gradient"
                      size="lg"
                      onClick={() =>
                        runAction(
                          () =>
                            api.post(`/auctions/${auction.id}/bid`, {
                              team_id: activeTeamId,
                              idempotency_key: `${auction.id}-${auction.current_player?.id}-${Date.now()}`,
                            }),
                          'Bid placed!'
                        )
                      }
                    >
                      Place Bid
                    </GalaxyButton>
                  </div>
                </div>
              )}

              {roleTab === 'auctioneer' && (
                <div className="mt-6 border-t border-[#E2E8F0] pt-6 space-y-4">
                  <div className="flex flex-wrap gap-2.5">
                    <GalaxyButton
                      variant="gradient"
                      size="sm"
                      onClick={() =>
                        runAction(() => api.post(`/auctions/${auction.id}/sold`), 'Player marked SOLD!')
                      }
                    >
                      <Check className="h-4 w-4 mr-1" /> Sold
                    </GalaxyButton>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => api.post(`/auctions/${auction.id}/unsold`), 'Marked UNSOLD.')
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE3EE] px-4 text-xs font-semibold text-[#0F172A] hover:border-[#E11D48]"
                    >
                      <X className="h-4 w-4 text-[#E11D48]" /> Unsold
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => api.post(`/auctions/${auction.id}/next-player`), 'Next player loaded.')
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE3EE] px-4 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8]"
                    >
                      Next Player
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => api.post(`/auctions/${auction.id}/undo`), 'Last bid undone.')
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE3EE] px-4 text-xs font-semibold text-[#0F172A]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Undo Bid
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() => api.post(`/auctions/${auction.id}/toggle-pause`))
                      }
                      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#DDE3EE] px-4 text-xs font-semibold text-[#0F172A]"
                    >
                      {auction.status === 'paused' ? (
                        <>
                          <Play className="h-3.5 w-3.5" /> Resume
                        </>
                      ) : (
                        <>
                          <Pause className="h-3.5 w-3.5" /> Pause
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={spinTieBreaker}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0F172A] px-4 text-xs font-semibold text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" /> Tie-Breaker Wheel
                    </button>
                  </div>
                  {wheelWinner && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-900">
                      Tie-Breaker Wheel Selected: {wheelWinner}
                    </div>
                  )}
                </div>
              )}

              {roleTab === 'register' && (
                <form onSubmit={handlePlayerRegister} className="mt-6 border-t border-[#E2E8F0] pt-6 space-y-3">
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    Register as a Player ({auction.registration_fee > 0 ? `₹${auction.registration_fee} via Razorpay` : 'Free'})
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="Full Name"
                      className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm"
                    />
                    <input
                      required
                      value={pRole}
                      onChange={(e) => setPRole(e.target.value)}
                      placeholder="Role / Position"
                      className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm"
                    />
                    <input
                      value={pCity}
                      onChange={(e) => setPCity(e.target.value)}
                      placeholder="City"
                      className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm"
                    />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">
                    Submit Player Entry
                  </GalaxyButton>
                </form>
              )}

              {roleTab === 'results' && (
                <div className="mt-6 border-t border-[#E2E8F0] pt-6 space-y-4">
                  <h3 className="text-base font-semibold text-[#0F172A]">Auction Results Summary</h3>
                  {(() => {
                    const soldPlayers = auction.players.filter((p) => p.status === 'sold');
                    const totalSpend = soldPlayers.reduce((sum, p) => sum + (p.sold_price || 0), 0);
                    const topBuys = [...soldPlayers].sort((a, b) => (b.sold_price || 0) - (a.sold_price || 0)).slice(0, 5);
                    const steals = soldPlayers.filter((p) => (p.sold_price || 0) <= p.base_price * 1.2).slice(0, 5);
                    return (
                      <>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#DDE3EE]">
                            <div className="text-xs text-[#64748B]">Total Spend</div>
                            <div className="text-lg font-semibold text-[#1D4ED8]">₹{totalSpend.toLocaleString('en-IN')}</div>
                          </div>
                          <div className="rounded-xl bg-[#F8FAFC] p-4 border border-[#DDE3EE]">
                            <div className="text-xs text-[#64748B]">Players Sold</div>
                            <div className="text-lg font-semibold text-[#0F172A]">{soldPlayers.length}</div>
                          </div>
                        </div>
                        {topBuys.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-semibold uppercase text-[#64748B]">Top Buys</div>
                            {topBuys.map((p) => (
                              <div key={p.id} className="flex justify-between text-sm border-b border-[#E2E8F0] pb-1.5">
                                <span>{p.name} ({p.role})</span>
                                <span className="font-semibold text-[#1D4ED8]">₹{(p.sold_price || 0).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {steals.length > 0 && (
                          <div className="space-y-2">
                            <div className="text-xs font-semibold uppercase text-[#64748B]">Steals (Value Picks)</div>
                            {steals.map((p) => (
                              <div key={p.id} className="flex justify-between text-sm border-b border-[#E2E8F0] pb-1.5">
                                <span>{p.name} ({p.role})</span>
                                <span className="font-semibold text-emerald-700">₹{(p.sold_price || 0).toLocaleString('en-IN')}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}

              {roleTab === 'config' && (
                <div className="mt-6 border-t border-[#E2E8F0] pt-6 space-y-3 text-sm">
                  <h3 className="text-base font-semibold text-[#0F172A]">Config &amp; Conductors</h3>
                  <div><strong>Team Purse:</strong> ₹{auction.team_purse.toLocaleString('en-IN')}</div>
                  <div><strong>Squad Limits:</strong> {auction.min_squad_size} – {auction.max_squad_size} players</div>
                  <div><strong>Bid Timer:</strong> {auction.bid_timer_seconds} seconds</div>
                  <div><strong>Registration Fee:</strong> {auction.registration_fee > 0 ? `₹${auction.registration_fee}` : 'Free'}</div>
                  <p className="text-xs text-[#64748B]">
                    Conductors (organisers &amp; auctioneers) manage live turns from the Setup &amp; Run tab.
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-[#0F172A]">Player Pool</h3>
              <div className="mt-4 divide-y divide-[#E2E8F0]">
                {auction.players.map((p) => (
                  <div key={p.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <span className="font-semibold text-[#0F172A]">{p.name}</span>
                      <span className="ml-2 text-xs text-[#64748B]">
                        {p.role} · {p.category_set}
                      </span>
                    </div>
                    <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-xs font-semibold uppercase text-[#0F172A]">
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-[#0F172A]">Franchise Purses &amp; Squads</h3>
              <div className="mt-4 space-y-3">
                {auction.teams.map((team) => (
                  <div key={team.id} className="rounded-xl border border-[#DDE3EE] p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-3.5 w-3.5 rounded-full"
                          style={{ backgroundColor: team.color_hex }}
                        />
                        <span className="font-semibold text-[#0F172A]">{team.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-[#64748B]">
                        {team.players_count}/{auction.max_squad_size} players
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-semibold text-[#1D4ED8]">
                      Remaining Purse: ₹{team.remaining_purse.toLocaleString('en-IN')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold text-[#0F172A]">Live Activity Feed</h3>
              <div className="mt-3 space-y-2 text-xs text-[#64748B]">
                {(auction.events ?? []).length === 0 ? (
                  <p>Waiting for first bid...</p>
                ) : (
                  auction.events!.map((ev) => (
                    <div key={ev.id} className="rounded-lg bg-[#F8FAFC] px-3 py-2">
                      <span className="font-semibold uppercase text-[#0F172A]">{ev.event_type}</span>{' '}
                      {ev.payload?.team_name ? `· ${ev.payload.team_name}` : ''}{' '}
                      {ev.payload?.amount ? `· ₹${Number(ev.payload.amount).toLocaleString('en-IN')}` : ''}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
