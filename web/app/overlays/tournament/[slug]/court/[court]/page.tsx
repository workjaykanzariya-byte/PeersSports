'use client';

import { Suspense, use } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { SITE } from '@/lib/data/site';

function CourtOverlayCanvas({ slug, court }: { slug: string; court: string }) {
  const courtName = decodeURIComponent(court);
  const { data, isLoading, isError } = useQuery({
    queryKey: ['overlay-court', slug, courtName],
    queryFn: () => api.get<any>(`/tournaments/${slug}/overlay?court=${encodeURIComponent(courtName)}`),
    refetchInterval: 5000,
    retry: false,
  });

  if (isLoading) return <div className="min-h-screen bg-transparent" />;
  if (isError || !data?.tournament) {
    return (
      <div className="min-h-screen bg-transparent p-6 flex items-end justify-start">
        <div className="rounded-2xl border border-white/20 bg-[#050B17]/95 px-5 py-4 text-sm text-white">
          Overlay not found for tournament &ldquo;{slug}&rdquo; ({courtName}).
        </div>
      </div>
    );
  }

  const t = data.tournament;
  const s = data.settings;
  const match = data.current_match;

  return (
    <div className="min-h-screen bg-transparent p-6 flex items-end justify-start">
      <div
        className="w-full max-w-xl rounded-2xl border border-white/20 bg-[#050B17]/95 p-5 text-white shadow-2xl"
        style={{ borderColor: s?.primary_color || '#1D4ED8' }}
      >
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider">
          <span style={{ color: s?.primary_color || '#38BDF8' }}>
            {SITE.name} · {t.title} · {courtName}
          </span>
          <span className="rounded-full px-2 py-0.5 text-white" style={{ backgroundColor: s?.accent_color || '#E11D48' }}>
            {match?.status?.toUpperCase() || 'COURT'}
          </span>
        </div>

        {match ? (
          <div className="mt-3 space-y-2 text-base font-semibold">
            <div className="flex items-center justify-between">
              <span>{match.participant_a_name}</span>
              <span className="text-[#38BDF8]">{match.score_a || '0'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>{match.participant_b_name}</span>
              <span className="text-[#FB7185]">{match.score_b || '0'}</span>
            </div>
            <div className="text-[11px] font-normal text-[#94A3B8]">
              {match.round_name} · Match #{match.match_number}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#94A3B8]">No match currently assigned to {courtName}.</p>
        )}
      </div>
    </div>
  );
}

export default function TournamentCourtOverlayPage({
  params,
}: {
  params: Promise<{ slug: string; court: string }>;
}) {
  const { slug, court } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-transparent" />}>
      <CourtOverlayCanvas slug={slug} court={court} />
    </Suspense>
  );
}
