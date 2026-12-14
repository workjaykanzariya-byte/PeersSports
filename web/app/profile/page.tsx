'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { ErrorRetry } from '@/components/ui/StateViews';

interface ProfileUser {
  id: number;
  name: string;
  email: string;
  handle: string | null;
  athlete_id: string | null;
  photo_url: string | null;
  profile_complete?: boolean;
}

export default function ProfilePage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['profile-me'],
    queryFn: () => api.get<{ user: ProfileUser }>('/auth/me'),
    retry: false,
  });

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [handle, setHandle] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (data?.user) {
      setName(data.user.name || '');
      setEmail(data.user.email || '');
      setHandle(data.user.handle || '');
      setPhotoUrl(data.user.photo_url || '');
    }
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setSaved(null);
    try {
      await api.patch('/profile', {
        name,
        email,
        handle,
        photo_url: photoUrl || null,
      });
      setSaved('Profile updated! You are ready to register for tournaments.');
      refetch();
    } catch (e: any) {
      setErr(e?.message || 'Could not update profile.');
    }
  }

  if (isLoading) {
    return <div className="shell py-14"><div className="h-64 max-w-xl animate-pulse rounded-2xl bg-slate-100" /></div>;
  }

  if (isError || !data?.user) {
    return (
      <div className="shell max-w-xl py-16 space-y-4">
        <ErrorRetry message="Sign in required to view your profile." onRetry={() => refetch()} />
        <div className="text-center">
          <GalaxyButton href="/sign-in?redirect=/profile" variant="gradient" size="sm">
            Sign in
          </GalaxyButton>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="brand-pill">My Profile</span>
            <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Athlete Profile</h1>
          </div>
          {data.user.athlete_id && (
            <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 px-4 py-2 text-right">
              <div className="text-[10px] font-semibold uppercase text-[#64748B]">Athlete ID</div>
              <div className="text-sm font-bold text-[#1D4ED8]">{data.user.athlete_id}</div>
            </div>
          )}
        </div>

        {saved && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{saved}</div>}
        {err && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-[#E11D48]">{err}</div>}

        <form onSubmit={save} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#0F172A]">
              Full Name <span className="text-[#E11D48]">*</span>
            </label>
            <input id="prof-name" required value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="prof-email" className="block text-xs font-semibold text-[#0F172A]">
              Email <span className="text-[#E11D48]">*</span>
            </label>
            <input id="prof-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="prof-handle" className="block text-xs font-semibold text-[#0F172A]">
              Unique Handle <span className="text-[#E11D48]">*</span>
            </label>
            <input id="prof-handle" required value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="e.g. rohan_kapoor" className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
          </div>
          <div>
            <label htmlFor="prof-photo" className="block text-xs font-semibold text-[#0F172A]">
              Photo URL
            </label>
            <input id="prof-photo" type="url" value={photoUrl} onChange={(e) => setPhotoUrl(e.target.value)} placeholder="https://..." className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
          </div>
          <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
            Save Profile
          </GalaxyButton>
        </form>
      </div>
    </div>
  );
}
