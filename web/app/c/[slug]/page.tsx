'use client';

import { use } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import type { Organisation, Tournament } from '@/lib/api/types';

export default function OrganisationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['org', slug],
    queryFn: () =>
      api.get<{ data: Organisation & { tournaments?: Tournament[] } }>(`/organisations/${slug}`),
  });

  const org = data?.data;

  async function follow() {
    try {
      await api.post(`/organisations/${slug}/follow`);
      refetch();
    } catch {
      alert('Please sign in to follow this organisation.');
    }
  }

  if (isLoading) return <div className="shell py-16"><div className="h-48 animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (!org) return <div className="shell py-16">Organisation not found</div>;

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell space-y-8">
        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-8 shadow-sm flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="brand-pill">{org.sport_focus}</span>
            <h1 className="mt-3 text-3xl font-semibold text-[#0F172A]">{org.name}</h1>
            <p className="mt-2 text-sm text-[#64748B] max-w-2xl">{org.description}</p>
            <div className="mt-4 flex gap-5 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {org.city}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {org.members_count} members</span>
            </div>
          </div>
          <GalaxyButton variant="gradient" size="sm" onClick={follow}>
            Follow / Join Club
          </GalaxyButton>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#0F172A]">Tournaments by {org.name}</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {(org.tournaments ?? []).map((t) => (
              <Link
                key={t.id}
                href={`/tournaments/${t.slug}`}
                className="rounded-2xl border border-[#DDE3EE] bg-white p-5 shadow-sm hover:border-[#1D4ED8]"
              >
                <div className="text-xs font-semibold uppercase text-[#1D4ED8]">{t.sport}</div>
                <div className="mt-2 font-semibold text-[#0F172A]">{t.title}</div>
                <div className="mt-1 text-xs text-[#64748B]">{t.city}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
