'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Briefcase } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import type { CrewProfile } from '@/lib/api/types';

const ROLES = [
  { key: '', label: 'All Roles' },
  { key: 'scorer', label: 'Scorers' },
  { key: 'umpire', label: 'Umpires / Referees' },
  { key: 'streamer', label: 'Streamers' },
  { key: 'commentator', label: 'Commentators (Soon)' },
];

export default function MarketplacePage() {
  const [role, setRole] = useState('');
  const [city, setCity] = useState('');
  const [bookingId, setBookingId] = useState<number | null>(null);
  const [eventDate, setEventDate] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['crew', role, city],
    queryFn: () => {
      const p = new URLSearchParams();
      if (role) p.set('role', role);
      if (city) p.set('city', city);
      return api.get<{ data: CrewProfile[] }>(`/marketplace/crew?${p.toString()}`);
    },
  });

  async function sendBook(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingId) return;
    try {
      const res = await api.post<{ message: string }>(`/marketplace/crew/${bookingId}/book`, {
        event_date: eventDate,
      });
      setMsg(res.message);
      setBookingId(null);
    } catch (err: any) {
      setMsg(err?.message || 'Sign in as an organizer to send a booking request.');
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Peers Sports Crew</span>
            <h1 className="mt-3 text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Book Match-Day Crew
            </h1>
            <p className="mt-2 text-base text-[#64748B]">
              Phone numbers stay private until the crew member accepts your booking request.
            </p>
          </div>
          <GalaxyButton href="/marketplace/join" variant="gradient" size="sm">
            Join Crew
          </GalaxyButton>
        </div>

        {msg && (
          <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 p-4 text-sm text-[#0F172A]">
            {msg}
          </div>
        )}

        <div className="flex flex-wrap gap-3 rounded-2xl border border-[#DDE3EE] bg-white p-4">
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <button
                key={r.key}
                type="button"
                onClick={() => setRole(r.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                  role === r.key ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Filter by city..."
            className="h-10 rounded-xl border border-[#8190A7] px-3 text-sm ml-auto"
          />
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl bg-white border border-[#DDE3EE]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(data?.data ?? []).map((c) => (
              <div key={c.id} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                      {c.role}
                    </span>
                    <span className="text-sm font-semibold text-[#0F172A]">₹{c.day_rate_inr}/day</span>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold text-[#0F172A]">{c.name}</h2>
                  <p className="mt-1 text-xs text-[#64748B]">{c.sports.join(', ')}</p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {c.city}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5" /> {c.experience_years} yrs
                    </span>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setBookingId(c.id)}
                    className="w-full rounded-full bg-[#0F172A] py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                  >
                    Request Booking
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {bookingId && (
          <form onSubmit={sendBook} className="rounded-2xl border border-[#1D4ED8] bg-white p-6 shadow-md max-w-md">
            <h3 className="text-base font-semibold">Select Event Date</h3>
            <input
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-3 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
            />
            <div className="mt-4 flex gap-3">
              <GalaxyButton type="submit" variant="gradient" size="sm">
                Send Request
              </GalaxyButton>
              <button type="button" onClick={() => setBookingId(null)} className="text-sm text-[#64748B]">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
