'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Users, Trophy, Dumbbell, Pencil, Trash2 } from 'lucide-react';
import { api, getAuthToken } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { EmptyState, ErrorRetry } from '@/components/ui/StateViews';
import type { Organisation, Tournament } from '@/lib/api/types';

export default function OrganisationDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [signedIn, setSignedIn] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    setSignedIn(Boolean(getAuthToken()));
  }, []);

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['org', slug],
    retry: false,
    queryFn: () =>
      api.get<{
        data: Organisation & {
          banner_url?: string | null;
          sports?: string[];
          social_links?: Record<string, string | null> | null;
          tournaments?: Tournament[];
          is_member?: boolean;
          my_role?: string | null;
        };
      }>(`/organisations/${slug}`),
  });

  const org = data?.data;
  const isAdmin = org?.my_role === 'owner' || org?.my_role === 'admin';
  const isOwner = org?.my_role === 'owner';

  async function toggleJoin() {
    if (!org) return;
    if (org.is_member) {
      await api.del(`/organisations/${slug}/leave`);
    } else {
      await api.post(`/organisations/${slug}/follow`);
    }
    refetch();
  }

  async function deleteTournament(tSlug: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setMsg(null);
    try {
      await api.del(`/tournaments/${tSlug}`);
      setMsg(`Deleted "${title}".`);
      refetch();
    } catch (e: any) {
      setMsg(e?.message || 'Could not delete tournament.');
    }
  }

  if (isLoading) return <div className="shell py-12"><div className="h-56 animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError && !(error as any)?.message?.toLowerCase().includes('not found')) {
    return <div className="shell py-12"><ErrorRetry message="Could not load organisation." onRetry={() => refetch()} /></div>;
  }
  if (!org) return <div className="shell py-12"><EmptyState title="Organisation not found" ctaLabel="Browse Organisations" ctaHref="/publish" /></div>;

  const sportsCount = Array.isArray(org.sports) && org.sports.length > 0 ? org.sports.length : 1;

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-14">
      {org.banner_url ? (
        <div className="h-48 w-full bg-cover bg-center" style={{ backgroundImage: `url(${org.banner_url})` }} />
      ) : (
        <div className="h-32 w-full bg-gradient-to-r from-[#050B17] via-[#1D4ED8] to-[#E11D48]" />
      )}

      <div className="shell -mt-10 space-y-6">
        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            {org.logo_url && (
              <img
                src={org.logo_url}
                alt={org.name}
                className="h-16 w-16 shrink-0 rounded-2xl border border-[#E2E8F0] object-cover bg-white"
              />
            )}
          <div className="space-y-2">
            <span className="brand-pill">{org.sport_focus}</span>
            <h1 className="text-2xl font-semibold text-[#0F172A] sm:text-3xl">{org.name}</h1>
            {org.description && <p className="text-sm text-[#64748B] max-w-2xl">{org.description}</p>}
            <div className="flex flex-wrap gap-5 pt-1 text-xs text-[#64748B]">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {org.city}</span>
              <span className="inline-flex items-center gap-1"><Users className="h-3.5 w-3.5" /> {org.members_count} members</span>
              <span className="inline-flex items-center gap-1"><Trophy className="h-3.5 w-3.5" /> {org.tournaments_count ?? org.tournaments?.length ?? 0} tournaments</span>
              <span className="inline-flex items-center gap-1"><Dumbbell className="h-3.5 w-3.5" /> {sportsCount} sports</span>
            </div>
            {org.social_links && Object.values(org.social_links).some(Boolean) && (
              <div className="flex flex-wrap gap-2 pt-2">
                {Object.entries(org.social_links)
                  .filter(([, url]) => Boolean(url))
                  .map(([key, url]) => (
                    <a
                      key={key}
                      href={String(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-[#DDE3EE] bg-[#F8FAFC] px-3 py-1 text-xs font-medium capitalize text-[#1D4ED8] hover:border-[#1D4ED8]"
                    >
                      {key === 'x' ? 'X (Twitter)' : key}
                    </a>
                  ))}
              </div>
            )}
          </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!signedIn ? (
              <GalaxyButton href={`/sign-in?redirect=${encodeURIComponent(`/c/${slug}`)}`} variant="gradient" size="sm">
                Sign in to join
              </GalaxyButton>
            ) : (
              <>
                {org.is_member && !isOwner && (
                  <GalaxyButton variant="white-gradient" size="sm" onClick={toggleJoin}>
                    Leave
                  </GalaxyButton>
                )}
                {!org.is_member && (
                  <GalaxyButton variant="gradient" size="sm" onClick={toggleJoin}>
                    Join Club
                  </GalaxyButton>
                )}
                {isAdmin && (
                  <>
                    <Link
                      href={`/publish/organisation/${slug}/edit`}
                      className="inline-flex h-10 items-center rounded-full border border-[#DDE3EE] bg-white px-4 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8]"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/publish/organisation/${slug}/members`}
                      className="inline-flex h-10 items-center rounded-full border border-[#DDE3EE] bg-white px-4 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8]"
                    >
                      Manage members
                    </Link>
                    <GalaxyButton href={`/publish/tournament?org=${org.id}`} variant="gradient" size="sm">
                      Create tournament
                    </GalaxyButton>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {msg && <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 p-3 text-sm">{msg}</div>}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-[#0F172A]">Tournaments by {org.name}</h2>
          {(org.tournaments ?? []).length === 0 ? (
            <EmptyState title="No tournaments published yet" />
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {org.tournaments!.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl border border-[#DDE3EE] bg-white p-5 shadow-sm flex flex-col justify-between gap-4"
                >
                  <Link href={`/tournaments/${t.slug}`} className="block">
                    <div className="text-xs font-semibold uppercase text-[#1D4ED8]">{t.sport}</div>
                    <div className="mt-2 font-semibold text-[#0F172A] hover:text-[#1D4ED8]">{t.title}</div>
                    <div className="mt-1 text-xs text-[#64748B]">{t.city}</div>
                  </Link>
                  {isOwner && (
                    <div className="flex gap-2 pt-3 border-t border-[#E2E8F0] text-xs font-semibold">
                      <Link
                        href={`/publish/tournament/edit?slug=${t.slug}`}
                        className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1 text-[#0F172A] hover:border-[#1D4ED8]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => deleteTournament(t.slug, t.title)}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 text-[#E11D48] hover:bg-rose-50"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
