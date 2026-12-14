'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { ErrorRetry } from '@/components/ui/StateViews';

interface StatsResponse {
  tournaments_created: number;
  matches_scored: number;
  play_sessions: number;
}

export function StatsSection() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['home-stats'],
    queryFn: () => api.get<StatsResponse>('/stats'),
  });

  const items = [
    { label: 'Tournaments Created', value: data?.tournaments_created ?? 0 },
    { label: 'Matches Scored Live', value: data?.matches_scored ?? 0 },
    { label: 'Play Sessions Hosted', value: data?.play_sessions ?? 0 },
  ];

  return (
    <section className="section bg-white">
      <div className="shell">
        {isError ? (
          <ErrorRetry message="Could not load platform stats." onRetry={() => refetch()} />
        ) : (
          <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#DDE3EE] bg-[#F8FAFC] p-8 sm:grid-cols-3 sm:p-12 text-center">
            {items.map((s) => (
              <div key={s.label} className="space-y-2">
                {isLoading ? (
                  <div className="mx-auto h-11 w-24 animate-pulse rounded-xl bg-slate-200" />
                ) : (
                  <div className="text-4xl font-semibold tracking-tight sm:text-5xl bg-gradient-to-r from-[#1D4ED8] via-[#6366F1] to-[#E11D48] bg-clip-text text-transparent">
                    {s.value.toLocaleString('en-IN')}
                  </div>
                )}
                <div className="text-sm font-medium text-[#64748B]">{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
