'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { RequireAuth } from '@/components/site/RequireAuth';
import type { Organisation } from '@/lib/api/types';

const STEPS = ['Basics', 'Categories & Fees', 'Registration & Payment', 'Venue & Links', 'Preview & Publish'];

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

const PAYMENT_METHODS = [
  { value: 'free', label: 'Free' },
  { value: 'upi', label: 'UPI (Manual Proof)' },
  { value: 'bank', label: 'Bank Transfer (Manual Proof)' },
  { value: 'upi_and_bank', label: 'UPI & Bank (Manual Proof)' },
  { value: 'cash', label: 'Cash at Venue' },
  { value: 'contact_organiser', label: 'Contact Organiser' },
  { value: 'razorpay', label: 'Razorpay Online Checkout' },
];

export default function CreateTournamentWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [err, setErr] = useState<string | null>(null);

  const { data: myOrgs } = useQuery({
    queryKey: ['wizard-orgs'],
    queryFn: () => api.get<{ data: Organisation[] }>('/my/organisations'),
    retry: false,
  });

  const [organisationId, setOrganisationId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [sport, setSport] = useState('cricket');
  const [format, setFormat] = useState('knockout');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');

  const [categories, setCategories] = useState<
    { name: string; entry_type: string; entry_fee: number }[]
  >([]);

  const [acceptRegistrations, setAcceptRegistrations] = useState(true);
  const [squadSize, setSquadSize] = useState(11);
  const [currency, setCurrency] = useState('INR');
  const [feeNote, setFeeNote] = useState('');
  const [prizePool, setPrizePool] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi_and_bank');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [customQuestionsText, setCustomQuestionsText] = useState('');

  const [country, setCountry] = useState('India');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [rulebookUrl, setRulebookUrl] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState('');
  const [contact, setContact] = useState('');

  function validateStep(idx: number): boolean {
    setErr(null);
    if (idx === 0) {
      if (!title.trim() || !startDate) {
        setErr('Tournament name and start date are required.');
        return false;
      }
    }
    if (idx === 1) {
      if (categories.length === 0 || categories.some((c) => !c.name.trim())) {
        setErr('Add at least one named category.');
        return false;
      }
    }
    if (idx === 3) {
      if (!city.trim() || !venue.trim()) {
        setErr('City and venue are required.');
        return false;
      }
    }
    return true;
  }

  function nextStep() {
    if (validateStep(step)) {
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
    }
  }

  async function publish() {
    if (!validateStep(0) || !validateStep(1) || !validateStep(3)) return;
    setErr(null);
    try {
      const questions = customQuestionsText
        .split('\n')
        .map((q) => q.trim())
        .filter(Boolean);

      const res = await api.post<{ data: { slug: string } }>('/tournaments', {
        organisation_id: organisationId ? Number(organisationId) : undefined,
        title,
        slug: slug || undefined,
        sport,
        format,
        start_date: startDate,
        end_date: endDate || startDate,
        description,
        accept_registrations: acceptRegistrations,
        squad_size: Number(squadSize) || undefined,
        custom_questions: questions,
        currency,
        fee_note: feeNote || undefined,
        prize_pool: prizePool || undefined,
        payment_method: paymentMethod,
        payment_notes: paymentNotes || undefined,
        country,
        city,
        venue,
        map_url: mapUrl || undefined,
        cover_url: coverUrl || undefined,
        rulebook_url: rulebookUrl || undefined,
        whatsapp_url: whatsappUrl || undefined,
        contact: contact || undefined,
        categories,
      });
      router.push(`/tournaments/${res.data.slug}`);
    } catch (e: any) {
      setErr(e?.message || 'Sign in as an organisation Admin/Owner to publish.');
    }
  }

  const isWizardValid =
    Boolean(title.trim() && startDate && (endDate || startDate) && city.trim() && venue.trim()) &&
    categories.length > 0 &&
    categories.every((c) => c.name.trim().length > 0);

  function handleStepClick(targetIdx: number) {
    if (targetIdx <= step) {
      setErr(null);
      setStep(targetIdx);
      return;
    }
    for (let s = step; s < targetIdx; s++) {
      if (!validateStep(s)) return;
    }
    setStep(targetIdx);
  }

  return (
    <RequireAuth>
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="brand-pill">Tournament Wizard</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Create a Tournament</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => handleStepClick(i)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                step === i ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#DDE3EE] text-[#64748B]'
              }`}
            >
              {i + 1}. {s}
            </button>
          ))}
        </div>

        {err && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-[#E11D48]">{err}</div>}

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
          {step === 0 && (
            <>
              {(myOrgs?.data?.length ?? 0) > 0 && (
                <div>
                  <label htmlFor="wiz-org" className="block text-xs font-semibold text-[#0F172A]">Organisation</label>
                  <select id="wiz-org" value={organisationId} onChange={(e) => setOrganisationId(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                    <option value="">Default / Auto-select</option>
                    {myOrgs!.data.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wiz-title" className="block text-xs font-semibold text-[#0F172A]">
                    Tournament Name <span className="text-[#E11D48]">*</span>
                  </label>
                  <input id="wiz-title" required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-slug" className="block text-xs font-semibold text-[#0F172A]">URL Slug (optional)</label>
                  <input id="wiz-slug" value={slug} onChange={(e) => setSlug(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wiz-sport" className="block text-xs font-semibold text-[#0F172A]">
                    Sport <span className="text-[#E11D48]">*</span>
                  </label>
                  <select id="wiz-sport" value={sport} onChange={(e) => setSport(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                    {SPORTS.map((s) => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="wiz-format" className="block text-xs font-semibold text-[#0F172A]">
                    Format <span className="text-[#E11D48]">*</span>
                  </label>
                  <select id="wiz-format" value={format} onChange={(e) => setFormat(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                    <option value="knockout">Knockout</option>
                    <option value="round_robin">Round Robin</option>
                    <option value="group_knockout">Group + Knockout</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wiz-start" className="block text-xs font-semibold text-[#0F172A]">
                    Start Date <span className="text-[#E11D48]">*</span>
                  </label>
                  <input id="wiz-start" type="date" required value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-end" className="block text-xs font-semibold text-[#0F172A]">End Date</label>
                  <input id="wiz-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="wiz-desc" className="block text-xs font-semibold text-[#0F172A]">Description</label>
                <textarea id="wiz-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-xl border border-[#8190A7] p-3.5 text-sm" />
              </div>
            </>
          )}

          {step === 1 && (
            <div className="space-y-4">
              {categories.map((cat, idx) => (
                <div key={idx} className="rounded-xl border border-[#DDE3EE] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase text-[#1D4ED8]">Category #{idx + 1}</span>
                    {categories.length > 1 && (
                      <button type="button" onClick={() => setCategories((c) => c.filter((_, i) => i !== idx))} className="text-[#E11D48]">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold">Name <span className="text-[#E11D48]">*</span></label>
                      <input
                        value={cat.name}
                        onChange={(e) => setCategories((prev) => prev.map((c, i) => (i === idx ? { ...c, name: e.target.value } : c)))}
                        className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Entry Type</label>
                      <select
                        value={cat.entry_type}
                        onChange={(e) => setCategories((prev) => prev.map((c, i) => (i === idx ? { ...c, entry_type: e.target.value } : c)))}
                        className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
                      >
                        <option value="individual">Individual</option>
                        <option value="doubles">Doubles</option>
                        <option value="team">Team</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Fee ({currency})</label>
                      <input
                        type="number"
                        min={0}
                        value={cat.entry_fee}
                        onChange={(e) => setCategories((prev) => prev.map((c, i) => (i === idx ? { ...c, entry_fee: Number(e.target.value) } : c)))}
                        className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
                      />
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setCategories((c) => [...c, { name: '', entry_type: 'individual', entry_fee: 500 }])}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8]"
              >
                <Plus className="h-4 w-4" /> Add Another Category
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-medium text-[#0F172A]">
                <input type="checkbox" checked={acceptRegistrations} onChange={(e) => setAcceptRegistrations(e.target.checked)} className="h-4 w-4" />
                Accept Registrations Now
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="wiz-squad" className="block text-xs font-semibold">Max Squad Size</label>
                  <input id="wiz-squad" type="number" min={1} value={squadSize} onChange={(e) => setSquadSize(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-curr" className="block text-xs font-semibold">Currency</label>
                  <input id="wiz-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-prize" className="block text-xs font-semibold">Prize Pool</label>
                  <input id="wiz-prize" value={prizePool} onChange={(e) => setPrizePool(e.target.value)} placeholder="e.g. ₹50,000" className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="wiz-pm" className="block text-xs font-semibold">Payment Method</label>
                <select id="wiz-pm" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                  {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="wiz-pnotes" className="block text-xs font-semibold">Payment Instructions / UPI ID / Bank Details</label>
                <textarea id="wiz-pnotes" rows={3} value={paymentNotes} onChange={(e) => setPaymentNotes(e.target.value)} placeholder="UPI ID, account number, or cash instructions..." className="mt-1 w-full rounded-xl border border-[#8190A7] p-3 text-sm" />
              </div>
              <div>
                <label htmlFor="wiz-feenote" className="block text-xs font-semibold">Fee Note</label>
                <input id="wiz-feenote" value={feeNote} onChange={(e) => setFeeNote(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="wiz-qs" className="block text-xs font-semibold">Custom Registration Questions (one per line)</label>
                <textarea id="wiz-qs" rows={3} value={customQuestionsText} onChange={(e) => setCustomQuestionsText(e.target.value)} placeholder="Jersey Size&#10;T-Shirt Name" className="mt-1 w-full rounded-xl border border-[#8190A7] p-3 text-sm" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wiz-country" className="block text-xs font-semibold">Country</label>
                  <input id="wiz-country" value={country} onChange={(e) => setCountry(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-city" className="block text-xs font-semibold">City <span className="text-[#E11D48]">*</span></label>
                  <input id="wiz-city" required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
              </div>
              <div>
                <label htmlFor="wiz-venue" className="block text-xs font-semibold">Venue <span className="text-[#E11D48]">*</span></label>
                <input id="wiz-venue" required value={venue} onChange={(e) => setVenue(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="wiz-map" className="block text-xs font-semibold">Google Maps Link</label>
                  <input id="wiz-map" type="url" value={mapUrl} onChange={(e) => setMapUrl(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-cover" className="block text-xs font-semibold">Poster Image URL</label>
                  <input id="wiz-cover" type="url" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="wiz-rb" className="block text-xs font-semibold">Rulebook PDF URL</label>
                  <input id="wiz-rb" type="url" value={rulebookUrl} onChange={(e) => setRulebookUrl(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-wa" className="block text-xs font-semibold">WhatsApp Group Link</label>
                  <input id="wiz-wa" type="url" value={whatsappUrl} onChange={(e) => setWhatsappUrl(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="wiz-ct" className="block text-xs font-semibold">Organiser Contact</label>
                  <input id="wiz-ct" value={contact} onChange={(e) => setContact(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-2 text-sm text-[#0F172A]">
              <h2 className="text-lg font-semibold">Preview Before Publish</h2>
              <div><strong>Name:</strong> {title || '—'}</div>
              <div><strong>Sport &amp; Format:</strong> {sport} · {format}</div>
              <div><strong>Dates:</strong> {startDate} to {endDate || startDate}</div>
              <div><strong>Venue:</strong> {venue}, {city}, {country}</div>
              <div><strong>Payment Method:</strong> {paymentMethod}</div>
              <div><strong>Categories:</strong> {categories.map((c) => `${c.name} (${c.entry_type} · ${currency} ${c.entry_fee})`).join(', ')}</div>
            </div>
          )}

          <div className="flex justify-between pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="text-sm font-medium text-[#64748B] disabled:opacity-40"
            >
              Back
            </button>
            {step < STEPS.length - 1 ? (
              <GalaxyButton type="button" variant="gradient" size="sm" onClick={nextStep}>
                Next Step
              </GalaxyButton>
            ) : (
              <GalaxyButton
                type="button"
                variant="gradient"
                size="sm"
                disabled={!isWizardValid}
                onClick={publish}
              >
                Publish Tournament
              </GalaxyButton>
            )}
          </div>
        </div>
      </div>
    </div>
    </RequireAuth>
  );
}
