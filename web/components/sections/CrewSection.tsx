import { Mic, ShieldCheck, Video, ClipboardList } from 'lucide-react';
import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';

const ROLES = [
  { icon: ClipboardList, title: 'Scorers', desc: 'Ball-by-ball & point-by-point match day specialists.' },
  { icon: ShieldCheck, title: 'Umpires & Referees', desc: 'Certified officials across racquet, field, and indoor sports.' },
  { icon: Mic, title: 'Commentators', desc: 'Live venue & broadcast voices for finals and auctions.' },
  { icon: Video, title: 'Streamers', desc: 'Multi-camera & OBS overlay operators for court streams.' },
];

export function CrewSection() {
  return (
    <section className="section bg-[#F6F8FC] border-y border-[#E2E8F0]">
      <div className="shell">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <span className="brand-pill">{SITE.name} Crew</span>
            <h2 className="text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Hire verified match-day officials &amp; broadcast crew
            </h2>
            <p className="text-base leading-relaxed text-[#64748B]">
              Whether you are a freelance scorer, umpire, commentator, or streamer — or an
              organizer staffing a weekend championship — {SITE.name} Crew keeps bookings simple
              and phone numbers private until accepted.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <GalaxyButton href="/marketplace/join" variant="gradient" size="sm">
                Join Crew
              </GalaxyButton>
              <GalaxyButton href="/marketplace" variant="white-gradient" size="sm">
                Browse Crew
              </GalaxyButton>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <div
                  key={role.title}
                  className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm"
                >
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8]/10 to-[#E11D48]/10 text-[#1D4ED8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-[#0F172A]">{role.title}</h3>
                  <p className="mt-1.5 text-sm text-[#64748B]">{role.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
