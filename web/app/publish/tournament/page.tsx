'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

const STEPS = ['Basics', 'Categories & Fees', 'Venue & Schedule', 'Preview & Publish'];

export default function CreateTournamentWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [title, setTitle] = useState('');
  const [sport, setSport] = useState('badminton');
  const [format, setFormat] = useState('knockout');
  const [city, setCity] = useState('');
  const [venue, setVenue] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [catName, setCatName] = useState('Men’s Singles Open');
  const [entryType, setEntryType] = useState('individual');
  const [entryFee, setEntryFee] = useState(750);
  const [err, setErr] = useState<string | null>(null);

  async function publish() {
    setErr(null);
    try {
      const res = await api.post<{ data: { slug: string } }>('/tournaments', {
        title,
        sport,
        format,
        city,
        venue,
        start_date: startDate,
        end_date: endDate || startDate,
        description,
        categories: [{ name: catName, entry_type: entryType, entry_fee: Number(entryFee) }],
      });
      router.push(`/tournaments/${res.data.slug}`);
    } catch (e: any) {
      setErr(e?.message || 'Please sign in first to publish a tournament.');
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell max-w-3xl space-y-6">
        <div>
          <span className="brand-pill">Tournament Wizard</span>
          <h1 className="mt-3 text-3xl font-semibold text-[#0F172A]">Create a Tournament</h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(i)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                step === i ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#DDE3EE] text-[#64748B]'
              }`}
            >
              {i + 1}. {s}
            </button>
          ))}
        </div>

        {err && <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-[#E11D48]">{err}</div>}

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
          {step === 0 && (
            <>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tournament Title" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <select value={sport} onChange={(e) => setSport(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm">
                  <option value="badminton">Badminton</option>
                  <option value="cricket">Cricket</option>
                  <option value="football">Football</option>
                  <option value="tennis">Tennis</option>
                  <option value="pickleball">Pickleball</option>
                  <option value="table-tennis">Table Tennis</option>
                  <option value="squash">Squash</option>
                  <option value="kabaddi">Kabaddi</option>
                  <option value="padel">Padel</option>
                  <option value="carrom">Carrom</option>
                </select>
                <select value={format} onChange={(e) => setFormat(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm">
                  <option value="knockout">Knockout</option>
                  <option value="round_robin">Round Robin</option>
                  <option value="group_knockout">Group + Knockout</option>
                </select>
              </div>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Description" className="w-full rounded-xl border border-[#8190A7] p-3.5 text-sm" />
            </>
          )}

          {step === 1 && (
            <>
              <input value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="Category Name" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <select value={entryType} onChange={(e) => setEntryType(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm">
                  <option value="individual">Individual</option>
                  <option value="doubles">Doubles</option>
                  <option value="team">Team</option>
                </select>
                <input type="number" min={0} value={entryFee} onChange={(e) => setEntryFee(Number(e.target.value))} placeholder="Entry Fee (INR)" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
              <p className="text-xs text-[#64748B]">Paid categories automatically use Razorpay Checkout.</p>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                <input value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Venue Address" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
            </>
          )}

          {step === 3 && (
            <div className="space-y-2 text-sm text-[#0F172A]">
              <div><strong>Title:</strong> {title || 'Untitled'}</div>
              <div><strong>Sport &amp; Format:</strong> {sport} · {format}</div>
              <div><strong>Category:</strong> {catName} ({entryType}) · ₹{entryFee}</div>
              <div><strong>Venue:</strong> {venue}, {city}</div>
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
            {step < 3 ? (
              <GalaxyButton type="button" variant="gradient" size="sm" onClick={() => setStep((s) => s + 1)}>
                Next Step
              </GalaxyButton>
            ) : (
              <GalaxyButton type="button" variant="gradient" size="sm" onClick={publish}>
                Publish Tournament
              </GalaxyButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
