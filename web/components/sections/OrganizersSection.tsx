'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users, ArrowRight } from 'lucide-react';
import { api } from '@/lib/api/client';
import { LoadingCards, ErrorRetry, EmptyState } from '@/components/ui/StateViews';
import type { Organisation } from '@/lib/api/types';

export function OrganizersSection() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['home-organisations'],
    queryFn: () => api.get<{ data: Organisation[] }>('/organisations'),
  });

  const orgs = (data?.data ?? []).slice(0, 3);

  return (
    <section className="section bg-white">
      <div className="shell">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Organizers on Peers Sports</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
              Clubs &amp; academies hosting on Peers Sports
            </h2>
          </div>
          <Link
            href="/publish"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#E11D48]"
          >
            Browse organisations <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          {isLoading ? (
            <LoadingCards count={3} />
          ) : isError ? (
            <ErrorRetry message="Could not load organisations." onRetry={() => refetch()} />
          ) : orgs.length === 0 ? (
            <EmptyState
              title="No organisations yet"
              description="Create the first club or community organisation on Peers Sports."
              ctaLabel="Create Organisation"
              ctaHref="/publish/organisation/new"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {orgs.map((org) => (
                <Link
                  key={org.id}
                  href={`/c/${org.slug}`}
                  className="group rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#1D4ED8] hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      {org.sport_focus}
                    </span>
                    <span className="text-xs font-medium text-[#64748B]">
                      {org.tournaments_count ?? 0} events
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
                      {org.members_count} members
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
