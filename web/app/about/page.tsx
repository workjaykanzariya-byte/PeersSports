import { SITE } from '@/lib/data/site';
import { GalaxyButton } from '@/components/galaxy-button';

export default function AboutPage() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-3xl space-y-6">
        <span className="brand-pill">About Us</span>
        <h1 className="text-3xl font-semibold text-[#0F172A] sm:text-4xl">
          Built to modernize local &amp; regional sports on {SITE.name}
        </h1>
        <p className="text-base leading-relaxed text-[#64748B]">
          {SITE.name} ({SITE.domain}) replaces fragmented spreadsheets, messaging groups, and manual
          tracking with one unified operating system for tournament organizers, academies, players,
          match-day crew, and franchise auctions.
        </p>
        <div className="flex gap-3 pt-2">
          <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
            Create a Tournament
          </GalaxyButton>
          <GalaxyButton href="/demo" variant="white-gradient" size="sm">
            Book a Demo
          </GalaxyButton>
        </div>
      </div>
    </div>
  );
}
