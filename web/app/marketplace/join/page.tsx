'use client';

import { useState } from 'react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

export default function JoinCrewPage() {
  const [name, setName] = useState('');
  const [role, setRole] = useState('scorer');
  const [sports, setSports] = useState('cricket, badminton');
  const [city, setCity] = useState('');
  const [experience, setExperience] = useState(2);
  const [rate, setRate] = useState(1800);
  const [phone, setPhone] = useState('');
  const [availability, setAvailability] = useState('Weekends');
  const [done, setDone] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await api.post<{ message: string }>('/marketplace/join', {
      name,
      role,
      sports: sports.split(',').map((s) => s.trim()).filter(Boolean),
      city,
      experience_years: Number(experience),
      day_rate_inr: Number(rate),
      availability,
      contact_phone: phone,
    });
    setDone(res.message);
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-2xl">
        <span className="brand-pill">Join Crew</span>
        <h1 className="mt-3 text-3xl font-semibold text-[#0F172A]">Apply as Match-Day Crew</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          Create your profile as a scorer, umpire/referee, commentator, or live streamer.
        </p>

        {done ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
            {done}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <select value={role} onChange={(e) => setRole(e.target.value)} className="h-12 rounded-xl border border-[#8190A7] px-3 text-sm">
                <option value="scorer">Scorer</option>
                <option value="umpire">Umpire / Referee</option>
                <option value="streamer">Streamer</option>
                <option value="commentator" disabled>Commentator (Coming soon)</option>
              </select>
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <input required value={sports} onChange={(e) => setSports(e.target.value)} placeholder="Sports (comma separated)" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input type="number" min={0} value={experience} onChange={(e) => setExperience(Number(e.target.value))} placeholder="Experience (years)" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <input type="number" min={0} value={rate} onChange={(e) => setRate(Number(e.target.value))} placeholder="Day Rate (INR)" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input required value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="Availability" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone (kept private)" className="h-12 rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Submit Application
            </GalaxyButton>
          </form>
        )}
      </div>
    </div>
  );
}
