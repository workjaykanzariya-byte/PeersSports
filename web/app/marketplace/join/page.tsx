'use client';

import { useState } from 'react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { ALL_COUNTRIES, STATES_BY_COUNTRY } from '@/lib/data/countries';

const ALL_SPORTS = [
  'Cricket', 'Badminton', 'Football', 'Tennis', 'Pickleball', 'Table Tennis',
  'Squash', 'Kabaddi', 'Padel', 'Carrom', 'Volleyball', 'Basketball', 'Chess', 'Race Sports',
];

export default function JoinCrewPage() {
  const [reviewing, setReviewing] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('scorer');
  const [sports, setSports] = useState<string[]>(['Cricket']);
  const [country, setCountry] = useState('India');
  const [stateVal, setStateVal] = useState('Maharashtra');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState(2);

  const [currency, setCurrency] = useState('INR');
  const [feePerMatch, setFeePerMatch] = useState('');
  const [feePerDay, setFeePerDay] = useState('1800');
  const [feePerTournament, setFeePerTournament] = useState('');
  const [negotiable, setNegotiable] = useState(true);

  const [languages, setLanguages] = useState('English, Hindi');
  const [availability, setAvailability] = useState<'weekends' | 'weekdays' | 'flexible'>('weekends');
  const [bio, setBio] = useState('');
  const [consent, setConsent] = useState(false);

  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const allSelected = sports.length === ALL_SPORTS.length;

  function toggleAllSports() {
    setSports(allSelected ? [] : [...ALL_SPORTS]);
  }

  function toggleSport(s: string) {
    setSports((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  }

  function handleReview(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!name.trim() || !city.trim()) return setErr('Name and city are required.');
    if (sports.length === 0) return setErr('Select at least one sport.');
    if (!consent) return setErr('You must consent to show your profile to organisers.');
    setReviewing(true);
  }

  async function submitFinal() {
    setErr(null);
    try {
      const res = await api.post<{ message: string }>('/marketplace/join', {
        name,
        role,
        sports,
        country,
        state: stateVal,
        city,
        experience_years: Number(experience),
        currency,
        fee_per_match: feePerMatch ? Number(feePerMatch) : null,
        day_rate_inr: feePerDay ? Number(feePerDay) : 0,
        fee_per_tournament: feePerTournament ? Number(feePerTournament) : null,
        negotiable,
        languages: languages.split(',').map((l) => l.trim()).filter(Boolean),
        availability,
        contact_phone: phone || null,
        bio: bio || null,
        consent_public: consent,
      });
      setDone(res.message);
    } catch (e: any) {
      setErr(e?.message || 'Could not submit application.');
      setReviewing(false);
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 px-4">
      <div className="mx-auto max-w-2xl space-y-6">
        <div>
          <span className="brand-pill">Join Crew</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Apply as Match-Day Crew</h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Apply as a Scorer, Umpire/Referee, or Streamer. Phone numbers stay private until you accept a booking.
          </p>
        </div>

        {err && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-[#E11D48]">{err}</div>}

        {done ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
            {done}
          </div>
        ) : reviewing ? (
          <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4 text-sm">
            <h2 className="text-lg font-semibold text-[#0F172A]">Review Your Application</h2>
            <div><strong>Name &amp; Role:</strong> {name} ({role})</div>
            <div><strong>Location:</strong> {city}, {stateVal}, {country}</div>
            <div><strong>Sports:</strong> {sports.join(', ')}</div>
            <div><strong>Experience:</strong> {experience} years · <strong>Availability:</strong> {availability}</div>
            <div><strong>Fees ({currency}):</strong> Match: {feePerMatch || '—'} · Day: {feePerDay || '—'} · Tournament: {feePerTournament || '—'} {negotiable ? '(Negotiable)' : ''}</div>
            <div><strong>Languages:</strong> {languages}</div>
            {bio && <div><strong>About:</strong> {bio}</div>}
            <div className="flex gap-3 pt-4 border-t border-[#E2E8F0]">
              <button type="button" onClick={() => setReviewing(false)} className="text-sm font-semibold text-[#64748B]">
                Edit Details
              </button>
              <GalaxyButton type="button" variant="gradient" size="sm" onClick={submitFinal}>
                Confirm &amp; Submit Application
              </GalaxyButton>
            </div>
          </div>
        ) : (
          <form onSubmit={handleReview} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="crew-name" className="block text-xs font-semibold text-[#0F172A]">
                  Full Name <span className="text-[#E11D48]">*</span>
                </label>
                <input id="crew-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
              <div>
                <label htmlFor="crew-role" className="block text-xs font-semibold text-[#0F172A]">
                  Role <span className="text-[#E11D48]">*</span>
                </label>
                <select id="crew-role" value={role} onChange={(e) => setRole(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                  <option value="scorer">Scorer</option>
                  <option value="umpire">Umpire / Referee</option>
                  <option value="streamer">Streamer</option>
                  <option value="commentator" disabled>Commentator (Soon)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="crew-country" className="block text-xs font-semibold text-[#0F172A]">Country <span className="text-[#E11D48]">*</span></label>
                <select
                  id="crew-country"
                  value={country}
                  onChange={(e) => {
                    const next = e.target.value;
                    setCountry(next);
                    const nextStates = STATES_BY_COUNTRY[next];
                    setStateVal(nextStates ? nextStates[0] : '');
                  }}
                  className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
                >
                  {ALL_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="crew-state" className="block text-xs font-semibold text-[#0F172A]">State / Province <span className="text-[#E11D48]">*</span></label>
                {STATES_BY_COUNTRY[country] ? (
                  <select id="crew-state" value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                    {STATES_BY_COUNTRY[country].map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                ) : (
                  <input id="crew-state" required value={stateVal} onChange={(e) => setStateVal(e.target.value)} placeholder="State or province" className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
                )}
              </div>
              <div>
                <label htmlFor="crew-city" className="block text-xs font-semibold text-[#0F172A]">City <span className="text-[#E11D48]">*</span></label>
                <input id="crew-city" required value={city} onChange={(e) => setCity(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="crew-phone" className="block text-xs font-semibold text-[#0F172A]">Phone (optional)</label>
                <input id="crew-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
              <div>
                <label htmlFor="crew-exp" className="block text-xs font-semibold text-[#0F172A]">Experience (years) <span className="text-[#E11D48]">*</span></label>
                <input id="crew-exp" type="number" min={0} required value={experience} onChange={(e) => setExperience(Number(e.target.value))} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">Sports <span className="text-[#E11D48]">*</span></span>
                <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
                  <input type="checkbox" checked={allSelected} onChange={toggleAllSports} /> All sports
                </label>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 text-xs">
                {ALL_SPORTS.map((s) => (
                  <label key={s} className="flex items-center gap-2 rounded-lg border border-[#DDE3EE] px-3 py-2">
                    <input type="checkbox" checked={sports.includes(s)} onChange={() => toggleSport(s)} />
                    <span>{s}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-[#E2E8F0]">
              <span className="block text-xs font-semibold uppercase tracking-wider text-[#64748B]">Fees</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label htmlFor="crew-curr" className="block text-xs font-semibold">Currency</label>
                  <select id="crew-curr" value={currency} onChange={(e) => setCurrency(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-2 text-sm">
                    <option value="INR">INR (₹)</option>
                    <option value="USD">USD ($)</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="crew-fpm" className="block text-xs font-semibold">Per Match</label>
                  <input id="crew-fpm" type="number" min={0} value={feePerMatch} onChange={(e) => setFeePerMatch(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="crew-fpd" className="block text-xs font-semibold">Per Day</label>
                  <input id="crew-fpd" type="number" min={0} value={feePerDay} onChange={(e) => setFeePerDay(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
                <div>
                  <label htmlFor="crew-fpt" className="block text-xs font-semibold">Per Tournament</label>
                  <input id="crew-fpt" type="number" min={0} value={feePerTournament} onChange={(e) => setFeePerTournament(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#0F172A]">
                <input type="checkbox" checked={negotiable} onChange={(e) => setNegotiable(e.target.checked)} />
                Fees are negotiable
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="crew-lang" className="block text-xs font-semibold text-[#0F172A]">Languages</label>
                <input id="crew-lang" value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="English, Hindi, Marathi" className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
              </div>
              <div>
                <label htmlFor="crew-avail" className="block text-xs font-semibold text-[#0F172A]">Availability <span className="text-[#E11D48]">*</span></label>
                <select id="crew-avail" value={availability} onChange={(e) => setAvailability(e.target.value as any)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                  <option value="weekends">Weekends</option>
                  <option value="weekdays">Weekdays</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between">
                <label htmlFor="crew-bio" className="block text-xs font-semibold text-[#0F172A]">About</label>
                <span className="text-[11px] text-[#64748B]">{bio.length}/1000</span>
              </div>
              <textarea id="crew-bio" maxLength={1000} rows={4} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Certifications, tournaments covered, equipment..." className="mt-1 w-full rounded-xl border border-[#8190A7] p-3 text-sm" />
            </div>

            <label className="flex items-start gap-2 text-xs text-[#0F172A]">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
              <span>
                I consent to show my crew profile to tournament organisers on Peers Sports (my phone number stays hidden until I accept a booking). <span className="text-[#E11D48]">*</span>
              </span>
            </label>

            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Review Application
            </GalaxyButton>
          </form>
        )}
      </div>
    </div>
  );
}
