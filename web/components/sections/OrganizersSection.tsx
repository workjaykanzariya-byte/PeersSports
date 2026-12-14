import Link from 'next/link';
import { MapPin, Users, ArrowRight } from 'lucide-react';

const SAMPLE_ORGANISERS = [
  {
    slug: 'skyline-shuttle-club',
    name: 'Skyline Shuttle Club',
    sport: 'Badminton',
    city: 'Bengaluru',
    members: '1,420+',
    tournaments: 18,
  },
  {
    slug: 'western-turf-league',
    name: 'Western Turf League',
    sport: 'Cricket & Football',
    city: 'Mumbai',
    members: '2,850+',
    tournaments: 24,
  },
  {
    slug: 'capital-racquet-academy',
    name: 'Capital Racquet Academy',
    sport: 'Tennis & Pickleball',
    city: 'New Delhi',
    members: '960+',
    tournaments: 12,
  },
];

export function OrganizersSection() {
  return (
    <section className="section bg-white">
      <div className="shell">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Organizers on Peers Sports</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Trusted by active clubs &amp; academies
            </h2>
          </div>
          <Link
            href="/publish"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#E11D48]"
          >
            Browse organisations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {SAMPLE_ORGANISERS.map((org) => (
            <Link
              key={org.slug}
              href={`/c/${org.slug}`}
              className="group rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  {org.sport}
                </span>
                <span className="text-xs font-medium text-[#64748B]">
                  {org.tournaments} events
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-[#0F172A] group-hover:text-[#1D4ED8]">
                {org.name}
              </h3>
              <div className="mt-4 flex items-center gap-4 text-sm text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {org.city}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  {org.members} members
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
