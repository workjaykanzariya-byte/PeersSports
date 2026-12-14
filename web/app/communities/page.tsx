'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry, LoadingCards } from '@/components/ui/StateViews';
import type { Organisation } from '@/lib/api/types';

export default function CommunitiesPage() {
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['my-communities'],
    queryFn: () => api.get<{ data: (Organisation & { my_role: string })[] }>('/my/communities'),
    retry: false,
  });

  async function joinCode(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await api.post('/organisations/join-code', { code });
      setCode('');
      setMsg('Joined organisation!');
      refetch();
    } catch (err: any) {
      setMsg(err?.message || 'Could not join with that code.');
    }
  }

  async function leaveOrg(slug: string) {
    setMsg(null);
    try {
      await api.del(`/organisations/${slug}/leave`);
      refetch();
    } catch (err: any) {
      setMsg(err?.message || 'Could not leave organisation.');
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="shell space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">My Communities</span>
            <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">
              Organisations You Joined
            </h1>
          </div>
          <form onSubmit={joinCode} className="flex gap-2">
            <label htmlFor="join-code" className="sr-only">Join code</label>
            <input
              id="join-code"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Enter join / invite code"
              className="h-11 rounded-xl border border-[#8190A7] bg-white px-3 text-sm"
            />
            <GalaxyButton type="submit" variant="gradient" size="sm">
              Join
            </GalaxyButton>
          </form>
        </div>

        {msg && <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 p-3 text-sm">{msg}</div>}

        {isLoading ? (
          <LoadingCards count={3} />
        ) : isError ? (
          <ErrorRetry message="Sign in to view your communities." onRetry={() => refetch()} />
        ) : (data?.data ?? []).length === 0 ? (
          <EmptyState
            title="You haven't joined any communities yet"
            description="Browse organisations or enter an invite code above."
            ctaLabel="Browse Organisations"
            ctaHref="/publish"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {data!.data.map((org) => (
              <div key={org.id} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                      {org.my_role}
                    </span>
                  </div>
                  <Link href={`/c/${org.slug}`}>
                    <h2 className="mt-3 text-lg font-semibold text-[#0F172A] hover:text-[#1D4ED8]">{org.name}</h2>
                  </Link>
                  <div className="mt-3 flex gap-4 text-xs text-[#64748B]">
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {org.city}</span>
                    <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {org.members_count}</span>
                  </div>
                </div>
                {org.my_role !== 'owner' && (
                  <button
                    type="button"
                    onClick={() => leaveOrg(org.slug)}
                    className="mt-5 w-full rounded-full border border-rose-200 py-2 text-xs font-semibold text-[#E11D48] hover:bg-rose-50"
                  >
                    Leave Organisation
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
