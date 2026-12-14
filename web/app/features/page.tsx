import { GalaxyButton } from '@/components/galaxy-button';

const GROUPS = [
  {
    title: 'Publish & registrations',
    items: [
      { name: 'Organisation pages', desc: 'Dedicated public profile for your club, academy, or association.' },
      { name: 'Tournament pages', desc: 'SEO-ready event pages with rules, venues, categories, and share links.' },
      { name: 'Flexible registrations', desc: 'Individual, doubles, and team roster sign-ups with entry caps.' },
      { name: 'Razorpay online payments', desc: 'Instant UPI/card/netbanking checkout with automated verification & receipts.' },
    ],
  },
  {
    title: 'Draws & schedule',
    items: [
      { name: 'Categories & player import', desc: 'Bulk CSV/Excel import of players and teams into any category.' },
      { name: 'Smart draws & fixtures', desc: 'Knockout, round-robin, and group+knockout brackets with seeding.' },
      { name: 'Conflict-free scheduling', desc: 'Court and time-slot assignment with automatic player/court conflict checks.' },
    ],
  },
  {
    title: 'Live scoring & match day',
    items: [
      { name: 'Multi-sport live scoring', desc: 'Dedicated scoring rules for 10+ sports from the Peers Sports mobile app.' },
      { name: 'Standings & results', desc: 'Real-time points tables, net run-rates, and bracket progression.' },
      { name: 'Digital certificates', desc: 'Branded PDF certificates with unique verification codes.' },
      { name: 'Overlays & projector displays', desc: 'Transparent OBS browser sources and fullscreen venue scoreboards.' },
    ],
  },
  {
    title: 'Communities & engagement',
    items: [
      { name: 'Club communities', desc: 'Build followers, share updates, and grow repeat participation.' },
      { name: 'Play sessions', desc: 'Host open pickup games and track player slots.' },
      { name: 'Academy & venue bookings', desc: 'Manage training batches and court slot bookings with Razorpay.' },
      { name: 'Crew marketplace', desc: 'Hire verified scorers, umpires, commentators, and live streamers.' },
    ],
  },
];

export default function FeaturesPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell space-y-14">
        <div className="max-w-3xl">
          <span className="brand-pill">Platform Capabilities</span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[#0F172A] sm:text-5xl">
            Built for clubs, academies, and associations
          </h1>
          <p className="mt-4 text-lg text-[#64748B]">
            One connected platform for registrations, Razorpay collections, draws, live scoring,
            stream overlays, crew bookings, and player auctions.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <GalaxyButton href="/publish/tournament" variant="gradient" size="default">
              Create a Tournament
            </GalaxyButton>
            <GalaxyButton href="/auctions" variant="white-gradient" size="default">
              Open auctions →
            </GalaxyButton>
          </div>
        </div>

        <div className="space-y-10">
          {GROUPS.map((g) => (
            <div key={g.title} className="space-y-4">
              <h2 className="text-2xl font-semibold text-[#0F172A]">{g.title}</h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {g.items.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm"
                  >
                    <h3 className="text-base font-semibold text-[#0F172A]">{item.name}</h3>
                    <p className="mt-2 text-sm text-[#64748B]">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
