'use client';

import { Suspense, use } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { SITE } from '@/lib/data/site';

function OverlayCanvas({ slug }: { slug: string }) {
  const sp = useSearchParams();
  const type = sp.get('type') || 'match';

  const { data, isLoading, isError } = useQuery({
    queryKey: ['overlay-feed', slug],
    queryFn: () => api.get<any>(`/tournaments/${slug}/overlay`),
    refetchInterval: 5000,
    retry: false,
  });

  if (isLoading) return <div className="min-h-screen bg-transparent" />;
  if (isError || !data?.tournament) {
    return (
      <div className="min-h-screen bg-transparent p-6 flex items-end justify-start">
        <div className="rounded-2xl border border-white/20 bg-[#050B17]/95 px-5 py-4 text-sm text-white">
          Tournament overlay not found.
        </div>
      </div>
    );
  }

  const t = data?.tournament;
  const s = data?.settings;
  const fixtures: any[] = t?.fixtures ?? [];
  const activeMatch = fixtures.find((m) => m.status === 'live') ?? fixtures[0];

  const posClass =
    s?.position === 'top-left'
      ? 'items-start justify-start'
      : s?.position === 'top-right'
        ? 'items-start justify-end'
        : s?.position === 'bottom-center'
          ? 'items-end justify-center'
          : 'items-end justify-start';

  return (
    <div className={`min-h-screen bg-transparent p-6 flex ${posClass}`}>
      <div
        className="w-full max-w-xl rounded-2xl border border-white/20 bg-[#050B17]/95 p-5 text-white shadow-2xl"
        style={{ borderColor: s?.primary_color || '#1D4ED8' }}
      >
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
          <span style={{ color: s?.primary_color || '#38BDF8' }}>
            {SITE.name} · {t?.title || slug}
          </span>
          <span className="rounded-full px-2 py-0.5 text-white" style={{ backgroundColor: s?.accent_color || '#E11D48' }}>
            {type.toUpperCase()}
          </span>
        </div>

        {type === 'standings' ? (
          <div className="mt-3 space-y-1.5 text-xs">
            {fixtures.slice(0, 5).map((m) => (
              <div key={m.id} className="flex justify-between border-b border-white/10 pb-1">
                <span>{m.participant_a_name} vs {m.participant_b_name}</span>
                <span>{m.score_a || m.status}</span>
              </div>
            ))}
          </div>
        ) : activeMatch ? (
          <div className="mt-3 space-y-2 text-base font-semibold">
            <div className="flex items-center justify-between">
              <span>{activeMatch.participant_a_name}</span>
              <span className="text-[#38BDF8]">{activeMatch.score_a || '0'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{activeMatch.participant_b_name}</span>
              <span className="text-[#FB7185]">{activeMatch.score_b || '0'}</span>
            </div>
          </div>
        ) : (
          <div className="mt-3 text-xs text-[#CBD5E1]">Waiting for live match data...</div>
        )}
      </div>
    </div>
  );
}

export default function TournamentOverlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  return (
    <Suspense fallback={null}>
      <OverlayCanvas slug={slug} />
    </Suspense>
  );
}
