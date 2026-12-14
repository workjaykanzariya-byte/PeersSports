'use client';

import { use, useEffect, useState } from 'react';
import { getEcho } from '@/lib/echo/client';
import { SITE } from '@/lib/data/site';

export default function CourtOverlayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const courtName = decodeURIComponent(id);
  const [match, setMatch] = useState<{
    participant_a_name: string;
    participant_b_name: string;
    score_a: string;
    score_b: string;
    round_name: string;
  }>({
    participant_a_name: 'Player / Team A',
    participant_b_name: 'Player / Team B',
    score_a: '0',
    score_b: '0',
    round_name: 'LIVE',
  });

  useEffect(() => {
    const echo = getEcho();
    if (!echo) return;
    const slug = courtName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const ch = echo.channel(`court.${slug}`);
    ch.listen('.match.score.updated', (ev: any) => {
      if (ev?.payload) setMatch(ev.payload);
    });
    return () => echo.leaveChannel(`court.${slug}`);
  }, [courtName]);

  return (
    <div className="min-h-screen bg-transparent p-6 flex items-end justify-start">
      <div className="w-[420px] rounded-2xl border border-white/20 bg-[#050B17]/90 p-4 text-white shadow-2xl backdrop-blur">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
          <span>{SITE.name} · {courtName}</span>
          <span>{match.round_name}</span>
        </div>
        <div className="mt-2.5 space-y-1.5 text-sm font-semibold">
          <div className="flex items-center justify-between">
            <span>{match.participant_a_name}</span>
            <span className="text-[#38BDF8]">{match.score_a}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>{match.participant_b_name}</span>
            <span className="text-[#FB7185]">{match.score_b}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
