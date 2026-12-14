'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Share2, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { api } from '@/lib/api/client';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { SITE } from '@/lib/data/site';
import { GalaxyButton } from '@/components/galaxy-button';
import type { Tournament, RazorpayOrderResponse } from '@/lib/api/types';

const TABS = ['Overview', 'Categories & fees', 'Draws', 'Schedule', 'Results', 'Rules'] as const;

export default function TournamentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [tab, setTab] = useState<(typeof TABS)[number]>('Overview');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [participantName, setParticipantName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['tournament', slug],
    queryFn: () => api.get<{ data: Tournament & { fixtures?: any[] } }>(`/tournaments/${slug}`),
  });

  const tournament = data?.data;
  const categories = tournament?.categories ?? [];
  const selectedCat = categories.find((c) => c.id === Number(categoryId)) ?? categories[0];

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    if (!tournament || !selectedCat) return;
    setErrMsg(null);
    setStatusMsg(null);
    setSubmitting(true);

    try {
      const regRes = await api.post<{ data: { id: number }; requires_payment: boolean }>(
        `/tournaments/${tournament.slug}/register`,
        {
          category_id: selectedCat.id,
          participant_name: participantName,
          partner_name: partnerName || undefined,
          team_name: teamName || undefined,
          email,
          phone,
        }
      );

      if (!regRes.requires_payment) {
        setStatusMsg('Registration confirmed! Check your email for tournament details.');
        setSubmitting(false);
        return;
      }

      const order = await api.post<RazorpayOrderResponse>('/payments/razorpay/order', {
        payable_type: 'registration',
        payable_id: regRes.data.id,
      });

      await openRazorpayCheckout({
        key: order.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amountPaise: order.amount_paise,
        currency: order.currency,
        orderId: order.order_id,
        name: SITE.name,
        description: `${tournament.title} — ${selectedCat.name}`,
        prefill: order.prefill,
        onSuccess: async (rzp) => {
          await api.post('/payments/razorpay/verify', rzp);
          setStatusMsg(`Payment verified (${rzp.razorpay_payment_id})! Your slot is confirmed.`);
          refetch();
        },
        onDismiss: () => {
          setErrMsg('Checkout closed before payment completed.');
        },
      });
    } catch (err: any) {
      setErrMsg(err?.message || 'Could not complete registration.');
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="shell py-16">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="shell py-20 text-center">
        <h1 className="text-2xl font-semibold">Tournament not found</h1>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-16">
      <section className="bg-[#050B17] py-14 text-white">
        <div className="shell flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="space-y-3">
            <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
              {tournament.sport} · {tournament.format.replace('_', ' ')}
            </span>
            <h1 className="text-3xl font-semibold sm:text-4xl">{tournament.title}</h1>
            <div className="flex flex-wrap gap-5 text-sm text-[#CBD5E1]">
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

          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-4 text-sm font-medium hover:bg-white/10"
          >
            <Share2 className="h-4 w-4" /> Share event
          </button>
        </div>
      </section>

      <div className="shell mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-3">
            {TABS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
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
                <h2 className="text-xl font-semibold text-[#0F172A]">About this tournament</h2>
                <p className="text-sm leading-relaxed text-[#64748B]">{tournament.description}</p>
                {tournament.organisation && (
                  <div className="mt-6 rounded-xl border border-[#DDE3EE] bg-[#F8FAFC] p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs text-[#64748B]">Organized by</div>
                      <div className="font-semibold text-[#0F172A]">{tournament.organisation.name}</div>
                    </div>
                    <Link
                      href={`/c/${tournament.organisation.slug}`}
                      className="text-sm font-semibold text-[#1D4ED8] hover:underline"
                    >
                      View club →
                    </Link>
                  </div>
                )}
              </div>
            )}

            {tab === 'Categories & fees' && (
              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-[#0F172A]">Categories &amp; Entry Fees</h2>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between rounded-xl border border-[#DDE3EE] p-4"
                  >
                    <div>
                      <div className="font-semibold text-[#0F172A]">{cat.name}</div>
                      <div className="text-xs uppercase text-[#64748B]">{cat.entry_type}</div>
                    </div>
                    <div className="text-lg font-semibold text-[#1D4ED8]">
                      {cat.entry_fee === 0 ? 'Free' : `₹${cat.entry_fee}`}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {(tab === 'Draws' || tab === 'Schedule' || tab === 'Results') && (
              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-[#0F172A]">{tab}</h2>
                {(tournament.fixtures ?? []).length === 0 ? (
                  <p className="text-sm text-[#64748B]">
                    Draws and match schedules will appear here once published by the organizer.
                  </p>
                ) : (
                  tournament.fixtures!.map((m) => (
                    <div key={m.id} className="rounded-xl border border-[#DDE3EE] p-4 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-semibold uppercase text-[#1D4ED8]">
                          {m.round_name} · {m.court_name || 'Court 1'}
                        </div>
                        <div className="mt-1 font-semibold text-[#0F172A]">
                          {m.participant_a_name} vs {m.participant_b_name}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-[#0F172A]">
                          {m.score_a ? `${m.score_a} | ${m.score_b}` : m.status.toUpperCase()}
                        </div>
                        {m.court_name && (
                          <Link
                            href={`/overlays/court/${encodeURIComponent(m.court_name)}`}
                            className="text-xs text-[#1D4ED8] hover:underline"
                          >
                            OBS Overlay
                          </Link>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'Rules' && (
              <div className="space-y-3">
                <h2 className="text-xl font-semibold text-[#0F172A]">Rules &amp; Guidelines</h2>
                <p className="text-sm leading-relaxed text-[#64748B] whitespace-pre-line">
                  {tournament.rules || 'Standard federation rules apply.'}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-[#0F172A]">Register for this event</h3>
            <p className="mt-1 text-xs text-[#64748B] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" />
              Secured by Razorpay Checkout
            </p>

            {statusMsg && (
              <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}
            {errMsg && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-[#E11D48]">
                {errMsg}
              </div>
            )}

            <form onSubmit={handleRegister} className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#0F172A]">Category</label>
                <select
                  value={selectedCat?.id ?? ''}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm text-[#0F172A] focus:ring-2 focus:ring-[#1D4ED8]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.entry_fee === 0 ? 'Free' : `₹${c.entry_fee}`})
                    </option>
                  ))}
                </select>
              </div>

              <input
                required
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                placeholder="Player / Captain Name"
                className="h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3.5 text-sm text-[#0F172A] focus:ring-2 focus:ring-[#1D4ED8]"
              />

              {selectedCat?.entry_type === 'doubles' && (
                <input
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  placeholder="Partner Name"
                  className="h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3.5 text-sm text-[#0F172A]"
                />
              )}

              {selectedCat?.entry_type === 'team' && (
                <input
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="Team Name"
                  className="h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3.5 text-sm text-[#0F172A]"
                />
              )}

              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3.5 text-sm text-[#0F172A]"
              />

              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone Number"
                className="h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3.5 text-sm text-[#0F172A]"
              />

              <GalaxyButton type="submit" variant="gradient" size="default" className="w-full" disabled={submitting}>
                {submitting
                  ? 'Processing...'
                  : selectedCat && selectedCat.entry_fee > 0
                    ? `Pay ₹${selectedCat.entry_fee} & Register`
                    : 'Confirm Free Registration'}
              </GalaxyButton>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
