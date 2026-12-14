'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Gavel, MapPin, Calendar } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import type { Auction } from '@/lib/api/types';

export default function AuctionsPage() {
  const [status, setStatus] = useState('all');
  const [sport, setSport] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['auctions-list', status, sport],
    queryFn: () => {
      const p = new URLSearchParams();
      if (status !== 'all') p.set('status', status);
      if (sport) p.set('sport', sport);
      return api.get<{ data: Auction[] }>(`/auctions?${p.toString()}`);
    },
  });

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Live Player Auctions</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Franchise &amp; League Player Auctions
            </h1>
            <p className="mt-2 text-base text-[#64748B]">
              Real-time bidding rooms with virtual team purses, auctioneer consoles, and OBS overlays.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDE3EE] bg-white p-4">
          <div className="flex gap-2">
            {['all', 'live', 'upcoming', 'completed'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold uppercase transition ${
                  status === s ? 'bg-[#0F172A] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <select
            value={sport}
            onChange={(e) => setSport(e.target.value)}
            className="h-10 rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
          >
            <option value="">All Auction Sports</option>
            <option value="cricket">Cricket</option>
            <option value="football">Football</option>
            <option value="kabaddi">Kabaddi</option>
            <option value="volleyball">Volleyball</option>
            <option value="basketball">Basketball</option>
          </select>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-56 animate-pulse rounded-2xl bg-white border border-[#DDE3EE]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {(data?.data ?? []).map((a) => (
              <div
                key={a.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                      <Gavel className="h-3.5 w-3.5" /> {a.sport}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                        a.status === 'live'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-[#64748B]'
                      }`}
                    >
                      {a.status}
                    </span>
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-[#0F172A]">{a.title}</h2>
                  <div className="mt-3 space-y-1.5 text-sm text-[#64748B]">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-[#E11D48]" /> {a.city}
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#1D4ED8]" />
                      {new Date(a.starts_at).toLocaleDateString('en-IN')}
                    </div>
                    <div>Virtual Purse: ₹{a.team_purse.toLocaleString('en-IN')}</div>
                  </div>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E2E8F0]">
                  <GalaxyButton href={`/auctions/${a.slug}`} variant="gradient" size="sm" className="w-full">
                    {a.status === 'live' ? 'Enter Live Room' : 'View Auction'}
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
