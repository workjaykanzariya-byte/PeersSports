'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users, Settings, UserPlus } from 'lucide-react';
import { api, getAuthToken } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry, LoadingCards } from '@/components/ui/StateViews';
import type { Organisation } from '@/lib/api/types';

export default function PublishHubPage() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    setSignedIn(Boolean(getAuthToken()));
  }, []);

  const myOrgs = useQuery({
    queryKey: ['my-organisations'],
    enabled: signedIn,
    queryFn: () => api.get<{ data: (Organisation & { my_role: string })[] }>('/my/organisations'),
  });

  const publicOrgs = useQuery({
    queryKey: ['organisations'],
    queryFn: () => api.get<{ data: Organisation[] }>('/organisations'),
  });

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="shell space-y-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Organizer Workspace</span>
            <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">
              My Tournaments &amp; Organisations
            </h1>
          </div>
          <div className="flex flex-wrap gap-3">
            <GalaxyButton href="/publish/organisation/new" variant="white-gradient" size="sm">
              Create Organisation
            </GalaxyButton>
            <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
              Create Tournament
            </GalaxyButton>
          </div>
        </div>

        {signedIn && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-[#0F172A]">My Organisations</h2>
            {myOrgs.isLoading ? (
              <LoadingCards count={3} />
            ) : myOrgs.isError ? (
              <ErrorRetry message="Could not load your organisations." onRetry={() => myOrgs.refetch()} />
            ) : (myOrgs.data?.data ?? []).length === 0 ? (
              <EmptyState
                title="No organisations yet"
                description="Create your first club or academy to host tournaments."
                ctaLabel="Create Organisation"
                ctaHref="/publish/organisation/new"
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {myOrgs.data!.data.map((org) => (
                  <div key={org.id} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                        Role: {org.my_role}
                      </span>
                      <span className="text-xs text-[#64748B]">{org.tournaments_count ?? 0} tournaments</span>
                    </div>
                    <Link href={`/c/${org.slug}`} className="block text-lg font-semibold text-[#0F172A] hover:text-[#1D4ED8]">
                      {org.name}
                    </Link>
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2E8F0] text-xs font-semibold">
                      <Link
                        href={`/publish/organisation/${org.slug}/members`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1.5 text-[#0F172A] hover:border-[#1D4ED8]"
                      >
                        <UserPlus className="h-3.5 w-3.5" /> Open Members
                      </Link>
                      {(org.my_role === 'owner' || org.my_role === 'admin') && (
                        <Link
                          href={`/publish/organisation/${org.slug}/edit`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1.5 text-[#0F172A] hover:border-[#1D4ED8]"
                        >
                          <Settings className="h-3.5 w-3.5" /> Edit Org
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#0F172A]">All Organisations</h2>
          {publicOrgs.isLoading ? (
            <LoadingCards count={3} />
          ) : publicOrgs.isError ? (
            <ErrorRetry message="Could not load organisations." onRetry={() => publicOrgs.refetch()} />
          ) : (publicOrgs.data?.data ?? []).length === 0 ? (
            <EmptyState title="No organisations found" />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {publicOrgs.data!.data.map((org) => (
                <Link
                  key={org.id}
                  href={`/c/${org.slug}`}
                  className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm transition hover:border-[#1D4ED8]"
                >
                  <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                    {org.sport_focus}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-[#0F172A]">{org.name}</h3>
                  <p className="mt-1 text-xs text-[#64748B] line-clamp-2">{org.description}</p>
                  <div className="mt-4 flex items-center gap-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {org.city}</span>
                    <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {org.members_count}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
