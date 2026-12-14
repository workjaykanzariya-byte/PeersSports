'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import type { Organisation } from '@/lib/api/types';

export default function OrganisationsDirectoryPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['organisations'],
    queryFn: () => api.get<{ data: Organisation[] }>('/organisations'),
  });

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Communities &amp; Clubs</span>
            <h1 className="mt-3 text-3xl font-semibold text-[#0F172A] sm:text-4xl">
              Organisations on Peers Sports
            </h1>
          </div>
          <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
            Create Tournament
          </GalaxyButton>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-white border border-[#DDE3EE]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {(data?.data ?? []).map((org) => (
              <Link
                key={org.id}
                href={`/c/${org.slug}`}
                className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm transition hover:border-[#1D4ED8]"
              >
                <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                  {org.sport_focus}
                </span>
                <h2 className="mt-4 text-xl font-semibold text-[#0F172A]">{org.name}</h2>
                <p className="mt-2 text-sm text-[#64748B] line-clamp-2">{org.description}</p>
                <div className="mt-4 flex items-center gap-5 text-xs text-[#64748B]">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {org.city}</span>
                  <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {org.members_count} members</span>
                  <span>{org.tournaments_count ?? 0} tournaments</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
