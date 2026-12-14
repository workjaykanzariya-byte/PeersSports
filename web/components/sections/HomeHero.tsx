'use client';

import { useState } from 'react';
import { GalaxyButton } from '@/components/galaxy-button';
import { Trophy, Radio, CheckCircle2 } from 'lucide-react';

const SPORTS = [
  'Cricket',
  'Badminton',
  'Football',
  'Tennis',
  'Pickleball',
  'Table Tennis',
  'Squash',
  'Kabaddi',
  'Padel',
  'Carrom',
];

export function HomeHero() {
  const [selectedSport, setSelectedSport] = useState('Cricket');

  return (
    <section className="relative overflow-hidden bg-[#050B17] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(29, 78, 216, 0.35), transparent 45%), radial-gradient(circle at 80% 15%, rgba(225, 29, 72, 0.28), transparent 40%)',
        }}
      />
      <div className="shell relative py-16 md:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
              <Radio className="h-3.5 w-3.5 text-[#FB7185]" />
              All-in-one Tournament &amp; Player Auction OS
            </span>

            <h1 className="text-4xl font-semibold tracking-tight leading-[1.08] sm:text-5xl lg:text-6xl">
              Run every{' '}
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#FB7185] bg-clip-text text-transparent">
                tournament &amp; auction
              </span>{' '}
              without spreadsheets.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#CBD5E1] sm:text-lg">
              Launch branded event pages, collect instant Razorpay registrations, generate
              conflict-free draws, score live across 10+ sports, stream court overlays, and host
              IPL-style player auctions — all on Peers Sports.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              {SPORTS.map((sport) => {
                const active = sport === selectedSport;
                return (
                  <button
                    key={sport}
                    type="button"
                    onClick={() => setSelectedSport(sport)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-gradient-to-r from-[#1D4ED8] to-[#E11D48] text-white shadow-sm'
                        : 'border border-white/15 bg-white/5 text-[#CBD5E1] hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {sport}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-3">
              <GalaxyButton href="/publish/tournament" variant="gradient" size="lg">
                Create a Tournament
              </GalaxyButton>
              <GalaxyButton href="/#features" variant="transparent-light" size="lg">
                See how it works
              </GalaxyButton>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-[#0B1426]/90 p-5 shadow-2xl backdrop-blur">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-[#D4AF37]" />
                  <span className="text-sm font-semibold">{selectedSport} Championship Draw</span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Semi-Final 1 · Court A</div>
                    <div className="mt-2 flex items-center justify-between font-medium">
                      <span>Apex Strikers</span>
                      <span className="text-[#38BDF8]">21 · 21</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[#94A3B8]">
                      <span>Metro Royals</span>
                      <span>17 · 18</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-[10px] uppercase tracking-wider text-[#94A3B8]">Semi-Final 2 · Court B</div>
                    <div className="mt-2 flex items-center justify-between font-medium">
                      <span>Deccan United</span>
                      <span className="text-[#FB7185]">19 · 21 · 15</span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[#94A3B8]">
                      <span>Coastal Titans</span>
                      <span>21 · 16 · 12</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-center">
                  <div className="rounded-xl border border-[#38BDF8]/30 bg-gradient-to-br from-[#1D4ED8]/20 to-[#E11D48]/20 p-3.5">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                      Grand Final · 18:30
                    </div>
                    <div className="mt-2 space-y-1.5 font-medium">
                      <div className="flex items-center justify-between">
                        <span>Apex Strikers</span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      </div>
                      <div className="flex items-center justify-between text-[#CBD5E1]">
                        <span>Deccan United</span>
                        <span className="text-[10px] text-[#94A3B8]">Court 1</span>
                      </div>
                    </div>
                    <div className="mt-3 border-t border-white/10 pt-2 text-[11px] text-[#CBD5E1]">
                      OBS Overlay &amp; Certificates Ready
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
