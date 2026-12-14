'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, setAuthToken } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const res = await api.post<{ token: string }>('/auth/register', {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      setAuthToken(res.token);
      router.push('/dashboard');
    } catch (e: any) {
      setErr(e?.message || 'Registration failed');
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[80vh] py-16">
      <div className="shell max-w-md">
        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-8 shadow-sm space-y-5">
          <h1 className="text-2xl font-semibold text-[#0F172A]">Create your Peers Sports account</h1>
          {err && <div className="rounded-xl bg-rose-50 p-3 text-xs text-[#E11D48]">{err}</div>}
          <form onSubmit={submit} className="space-y-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 8 chars)" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input required type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} placeholder="Confirm Password" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Sign up
            </GalaxyButton>
          </form>
          <p className="text-xs text-[#64748B] text-center">
            Already have an account? <Link href="/sign-in" className="font-semibold text-[#1D4ED8]">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
