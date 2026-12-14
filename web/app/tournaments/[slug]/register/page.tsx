'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { api } from '@/lib/api/client';
import { openRazorpayCheckout } from '@/lib/razorpay';
import { SITE } from '@/lib/data/site';
import { GalaxyButton } from '@/components/galaxy-button';
import { ErrorRetry } from '@/components/ui/StateViews';
import type { RazorpayOrderResponse, Tournament } from '@/lib/api/types';

export default function TournamentRegisterPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [participantName, setParticipantName] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [teamName, setTeamName] = useState('');
  const [rosterText, setRosterText] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [proofUrl, setProofUrl] = useState('');
  const [doneMsg, setDoneMsg] = useState<string | null>(null);
  const [errMsg, setErrMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const meQuery = useQuery({
    queryKey: ['reg-me'],
    queryFn: () => api.get<{ user: { name: string; email: string; profile_complete?: boolean } }>('/auth/me'),
    retry: false,
  });

  const tQuery = useQuery({
    queryKey: ['reg-tournament', slug],
    queryFn: () =>
      api.get<{
        data: Tournament & {
          payment_method?: string;
          payment_notes?: string | null;
          custom_questions?: (string | { label: string; type: string; options?: string[] })[] | null;
        };
      }>(`/tournaments/${slug}`),
  });

  if (tQuery.isLoading) return <div className="shell py-12"><div className="h-64 max-w-2xl animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (tQuery.isError || !tQuery.data?.data) return <div className="shell max-w-2xl py-12"><ErrorRetry onRetry={() => tQuery.refetch()} /></div>;

  const tournament = tQuery.data.data;
  const categories = tournament.categories ?? [];
  const selectedCat = categories.find((c) => c.id === Number(categoryId)) ?? categories[0];
  const isManual = ['upi', 'bank', 'upi_and_bank', 'cash', 'contact_organiser'].includes(
    tournament.payment_method || ''
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCat) return;
    setErrMsg(null);
    setDoneMsg(null);
    setSubmitting(true);

    try {
      const roster = rosterText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await api.post<{
        data: { id: number; pass_code: string };
        requires_razorpay: boolean;
        is_manual_payment: boolean;
      }>(`/tournaments/${tournament.slug}/register`, {
        category_id: selectedCat.id,
        participant_name: participantName,
        partner_name: partnerName || undefined,
        team_name: teamName || undefined,
        roster: roster.length ? roster : undefined,
        email,
        phone,
        answers,
        payment_proof_url: proofUrl || undefined,
      });

      if (!res.requires_razorpay) {
        setDoneMsg(
          res.is_manual_payment
            ? `Registration submitted (Pass Code: ${res.data.pass_code}). Organiser will verify your payment.`
            : `Registration confirmed! Your Pass Code is ${res.data.pass_code}.`
        );
        return;
      }

      const order = await api.post<RazorpayOrderResponse>('/payments/razorpay/order', {
        payable_type: 'registration',
        payable_id: res.data.id,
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
          setDoneMsg(`Payment verified! Pass Code: ${res.data.pass_code}`);
        },
        onDismiss: () => setErrMsg('Checkout closed before payment completed.'),
      });
    } catch (err: any) {
      setErrMsg(err?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <Link href={`/tournaments/${slug}`} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
            ← Back to {tournament.title}
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Register for {tournament.title}
          </h1>
        </div>

        {meQuery.data?.user && meQuery.data.user.profile_complete === false && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Complete your Athlete Profile (name, email, unique handle) before registering.{' '}
            <Link href={`/profile?redirect=${encodeURIComponent(`/tournaments/${slug}/register`)}`} className="font-semibold underline">
              Go to Profile →
            </Link>
          </div>
        )}

        {doneMsg && (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 flex gap-2">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>{doneMsg}</span>
          </div>
        )}

        {errMsg && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-[#E11D48]">
            {errMsg}
          </div>
        )}

        <form onSubmit={submit} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
          <div>
            <label htmlFor="reg-cat" className="block text-xs font-semibold text-[#0F172A]">
              Category <span className="text-[#E11D48]">*</span>
            </label>
            <select
              id="reg-cat"
              value={selectedCat?.id ?? ''}
              onChange={(e) => setCategoryId(Number(e.target.value))}
              className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.entry_type} · {c.entry_fee === 0 ? 'Free' : `₹${c.entry_fee}`})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-[#0F172A]">
              Player / Captain Name <span className="text-[#E11D48]">*</span>
            </label>
            <input id="reg-name" required value={participantName} onChange={(e) => setParticipantName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
          </div>

          {selectedCat?.entry_type === 'doubles' && (
            <div>
              <label htmlFor="reg-partner" className="block text-xs font-semibold text-[#0F172A]">
                Partner Name <span className="text-[#E11D48]">*</span>
              </label>
              <input id="reg-partner" required value={partnerName} onChange={(e) => setPartnerName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
          )}

          {selectedCat?.entry_type === 'team' && (
            <>
              <div>
                <label htmlFor="reg-team" className="block text-xs font-semibold text-[#0F172A]">
                  Team Name <span className="text-[#E11D48]">*</span>
                </label>
                <input id="reg-team" required value={teamName} onChange={(e) => setTeamName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
              <div>
                <label htmlFor="reg-roster" className="block text-xs font-semibold text-[#0F172A]">
                  Squad Players (one name per line)
                </label>
                <textarea id="reg-roster" rows={4} value={rosterText} onChange={(e) => setRosterText(e.target.value)} className="mt-1 w-full rounded-xl border border-[#8190A7] p-3 text-sm" />
              </div>
            </>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#0F172A]">
                Email <span className="text-[#E11D48]">*</span>
              </label>
              <input id="reg-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#0F172A]">
                Phone <span className="text-[#E11D48]">*</span>
              </label>
              <input id="reg-phone" required value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
          </div>

          {(tournament.custom_questions ?? []).map((rawQ, idx) => {
            const q = typeof rawQ === 'string' ? { label: rawQ, type: 'text', options: [] } : rawQ;
            return (
              <div key={idx}>
                <label className="block text-xs font-semibold text-[#0F172A]">{q.label}</label>
                {q.type === 'dropdown' ? (
                  <select
                    value={answers[q.label] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.label]: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
                  >
                    <option value="">Select...</option>
                    {(q.options ?? []).map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={q.type === 'date_of_birth' ? 'date' : q.type === 'number' ? 'number' : 'text'}
                    value={answers[q.label] || ''}
                    onChange={(e) => setAnswers((prev) => ({ ...prev, [q.label]: e.target.value }))}
                    className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm"
                  />
                )}
              </div>
            );
          })}

          {isManual && selectedCat && selectedCat.entry_fee > 0 && (
            <div className="rounded-xl border border-[#DDE3EE] bg-[#F8FAFC] p-4 space-y-3">
              <div className="text-xs font-semibold uppercase text-[#1D4ED8]">
                Manual Payment Instructions ({tournament.payment_method})
              </div>
              <p className="text-xs text-[#64748B] whitespace-pre-line">
                {tournament.payment_notes || 'Pay the entry fee using the organiser UPI/bank details and paste your payment proof screenshot URL below.'}
              </p>
              <div>
                <label htmlFor="reg-proof" className="block text-xs font-semibold text-[#0F172A]">
                  Payment Proof / Receipt URL
                </label>
                <input
                  id="reg-proof"
                  value={proofUrl}
                  onChange={(e) => setProofUrl(e.target.value)}
                  placeholder="https://... or transaction reference"
                  className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
                />
              </div>
            </div>
          )}

          {!isManual && selectedCat && selectedCat.entry_fee > 0 && (
            <p className="text-xs text-[#64748B] flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#1D4ED8]" /> Secured by Razorpay Checkout
            </p>
          )}

          <GalaxyButton type="submit" variant="gradient" size="default" className="w-full" disabled={submitting}>
            {submitting ? 'Submitting...' : selectedCat && selectedCat.entry_fee > 0 ? `Submit Registration (₹${selectedCat.entry_fee})` : 'Confirm Free Registration'}
          </GalaxyButton>
        </form>
      </div>
    </div>
  );
}
