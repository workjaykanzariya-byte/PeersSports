'use client';

import { useState } from 'react';
import {
  CalendarCheck,
  GitBranch,
  Activity,
  Tv,
  Award,
  BarChart3,
  Gavel,
  Check,
} from 'lucide-react';
import { GalaxyButton } from '@/components/galaxy-button';

const CAPABILITIES = [
  {
    id: 'publish',
    title: 'Publish & registrations',
    icon: CalendarCheck,
    summary:
      'Launch a public tournament page in minutes with categories, entry fees, individual/doubles/team sign-ups, and instant Razorpay checkout.',
    bullets: [
      'Custom categories, age groups & entry caps',
      'Individual, doubles & full-team registration forms',
      'Instant Razorpay payments with automated receipts & verification',
    ],
    previewTitle: 'Men’s Singles Open · ₹750',
    previewMeta: 'Razorpay Checkout Enabled · 48 / 64 Slots Filled',
  },
  {
    id: 'draws',
    title: 'Smart draws & scheduling',
    icon: GitBranch,
    summary:
      'Generate seeded knockout, round-robin, or group+knockout brackets automatically and assign courts with zero time conflicts.',
    bullets: [
      'Automatic player/team CSV & Excel import',
      'Conflict detection across courts, players, and time slots',
      'One-click match rescheduling with live notifications',
    ],
    previewTitle: 'Knockout + Group Stage Engine',
    previewMeta: 'Zero court/player overlaps detected',
  },
  {
    id: 'scoring',
    title: 'Live scoring (in app)',
    icon: Activity,
    summary:
      'Scorers update matches ball-by-ball or point-by-point from the Peers Sports mobile app with instant WebSocket sync to the web.',
    bullets: [
      'Dedicated scoring rules for 10+ sports',
      'Offline-tolerant queue with undo & audit log',
      'Assigned scorer role per court or match',
    ],
    previewTitle: 'Court 2 · Live Match Sync',
    previewMeta: 'WebSocket latency < 150ms via Laravel Reverb',
  },
  {
    id: 'overlays',
    title: 'Court overlays & streaming',
    icon: Tv,
    summary:
      'Drop a transparent OBS overlay URL into your livestream or open the fullscreen projector scoreboard at the venue.',
    bullets: [
      'Per-court transparent OBS browser-source URL',
      'Fullscreen venue projector & TV scoreboard mode',
      'Live sponsor & tournament branding baked in',
    ],
    previewTitle: 'OBS Browser Source · /overlays/court/2',
    previewMeta: '1920×1080 Transparent · Auto-updates live',
  },
  {
    id: 'results',
    title: 'Results & standings',
    icon: BarChart3,
    summary:
      'Points tables, net run-rates, set differences, and progression brackets update automatically the moment a match finishes.',
    bullets: [
      'Live group standings & tie-breaker calculations',
      'Interactive public bracket & match history',
      'CSV/Excel results export for associations',
    ],
    previewTitle: 'Group A Standings · Live',
    previewMeta: 'Auto-calculated NRR & Head-to-Head',
  },
  {
    id: 'certificates',
    title: 'Digital certificates',
    icon: Award,
    summary:
      'Generate verifiable, Peers Sports-branded PDF certificates for winners, runners-up, and participants in one click.',
    bullets: [
      'Bulk PDF generation for entire categories',
      'Unique verification link & shareable download',
      'Available in web dashboard & mobile app',
    ],
    previewTitle: 'Verified Winner Certificate (PDF)',
    previewMeta: '128 certificates ready for download',
  },
  {
    id: 'auctions',
    title: 'Player auctions',
    icon: Gavel,
    summary:
      'Host IPL-style franchise auctions with virtual purses, tiered bid increments, live owner bidding rooms, and tie-breaker wheels.',
    bullets: [
      'Auctioneer console, team owner bidding & public watch page',
      'Atomic server-side bid locking for 20+ teams & 1000+ players',
      'One-click import of auctioned squads into your tournament',
    ],
    previewTitle: 'Live Auction Room · 8 Franchises',
    previewMeta: 'Virtual Purse · Real-time Reverb Bidding',
  },
];

export function HowItWorksSection() {
  const [activeId, setActiveId] = useState(CAPABILITIES[0].id);
  const active = CAPABILITIES.find((c) => c.id === activeId) ?? CAPABILITIES[0];
  const ActiveIcon = active.icon;

  return (
    <section id="features" className="section bg-[#F8FAFC] border-y border-[#E2E8F0]">
      <div className="shell">
        <div className="max-w-2xl">
          <span className="brand-pill">How it works</span>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
            Everything you need from{' '}
            <span className="brand-gradient-text">registration to podium</span>
          </h2>
          <p className="mt-3 text-base text-[#64748B]">
            Seven connected workflows designed for clubs, academies, schools, and tournament
            organizers.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-2.5">
            {CAPABILITIES.map((cap, idx) => {
              const Icon = cap.icon;
              const isActive = cap.id === activeId;
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setActiveId(cap.id)}
                  className={`w-full flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition ${
                    isActive
                      ? 'border-[#1D4ED8] bg-white shadow-sm'
                      : 'border-[#DDE3EE] bg-white/70 hover:bg-white'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                      isActive
                        ? 'bg-gradient-to-br from-[#1D4ED8] to-[#E11D48] text-white'
                        : 'bg-[#F1F5F9] text-[#0F172A]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                      Step 0{idx + 1}
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A]">{cap.title}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="h-full rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between">
              <div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1D4ED8] to-[#E11D48] text-white">
                  <ActiveIcon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-2xl font-semibold text-[#0F172A]">{active.title}</h3>
                <p className="mt-2.5 text-base leading-relaxed text-[#64748B]">{active.summary}</p>

                <ul className="mt-6 space-y-3">
                  {active.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-[#0F172A]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 rounded-2xl border border-[#DDE3EE] bg-[#F8FAFC] p-5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                    Live Workspace Preview
                  </div>
                  <div className="mt-1.5 text-base font-semibold text-[#0F172A]">
                    {active.previewTitle}
                  </div>
                  <div className="mt-1 text-sm text-[#64748B]">{active.previewMeta}</div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <GalaxyButton href="/features" variant="gradient" size="sm">
                  Explore all features
                </GalaxyButton>
                <GalaxyButton
                  href={active.id === 'auctions' ? '/auctions' : '/tournaments'}
                  variant="white-gradient"
                  size="sm"
                >
                  {active.id === 'auctions' ? 'Open auctions' : 'Browse tournaments'}
                </GalaxyButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
