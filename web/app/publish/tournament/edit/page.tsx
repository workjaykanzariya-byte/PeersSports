'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { RequireAuth } from '@/components/site/RequireAuth';
import { TournamentForm } from '@/components/site/TournamentForm';
import { EmptyState, ErrorRetry } from '@/components/ui/StateViews';

function EditTournamentInner() {
  const sp = useSearchParams();
  const slug = sp.get('slug') || '';
  const stepParam = Number(sp.get('step') || '1');
  const initialStep = Number.isFinite(stepParam) ? Math.max(0, Math.min(4, stepParam - 1)) : 0;

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['edit-tournament', slug],
    enabled: Boolean(slug),
    queryFn: () => api.get<{ data: any }>(`/tournaments/${slug}`),
  });

  if (!slug) {
    return (
      <div className="shell max-w-2xl py-12">
        <EmptyState title="Missing tournament slug" ctaLabel="My Tournaments" ctaHref="/publish" />
      </div>
    );
  }
  if (isLoading) return <div className="shell py-12"><div className="h-72 max-w-3xl animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError || !data?.data) return <div className="shell max-w-2xl py-12"><ErrorRetry onRetry={() => refetch()} /></div>;

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="brand-pill">Edit Tournament</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Edit {data.data.title}</h1>
        </div>
        <TournamentForm mode="edit" initial={data.data} initialStep={initialStep} />
      </div>
    </div>
  );
}

export default function EditTournamentPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="shell py-12 text-sm text-[#64748B]">Loading...</div>}>
        <EditTournamentInner />
      </Suspense>
    </RequireAuth>
  );
}
