'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => api.get<{ tournaments: any[]; registrations: any[] }>('/dashboard'),
  });

  if (isLoading) return <div className="shell py-16"><div className="h-48 animate-pulse rounded-2xl bg-slate-100" /></div>;

  if (error) {
    return (
      <div className="shell py-20 text-center space-y-4">
        <h1 className="text-2xl font-semibold text-[#0F172A]">Sign in to view your Organizer Dashboard</h1>
        <GalaxyButton href="/sign-in" variant="gradient" size="sm">
          Sign in
        </GalaxyButton>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12">
      <div className="shell space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <span className="brand-pill">Organizer Workspace</span>
            <h1 className="mt-2 text-3xl font-semibold text-[#0F172A]">My Tournaments &amp; Razorpay Logs</h1>
          </div>
          <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
            Create Tournament
          </GalaxyButton>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#0F172A]">Hosted Tournaments</h2>
          {(data?.tournaments ?? []).map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <Link href={`/tournaments/${t.slug}`} className="text-lg font-semibold text-[#0F172A] hover:text-[#1D4ED8]">
                  {t.title}
                </Link>
                <span className="text-xs font-semibold uppercase text-[#1D4ED8]">
                  {t.registrations?.length ?? 0} registrations
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0] text-sm">
                {(t.registrations ?? []).map((r: any) => (
                  <div key={r.id} className="flex items-center justify-between py-2.5">
                    <div>
                      <span className="font-medium text-[#0F172A]">{r.participant_name}</span>
                      <span className="ml-2 text-xs text-[#64748B]">{r.email}</span>
                    </div>
                    <div className="text-right text-xs">
                      <span className="font-semibold uppercase text-[#1D4ED8]">{r.payment_status}</span>
                      {r.payments?.[0]?.razorpay_payment_id && (
                        <div className="text-[#64748B]">{r.payments[0].razorpay_payment_id}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
