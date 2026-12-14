'use client';

import { useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function requestReset(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const res = await api.post<{ message: string }>('/auth/forgot-password', { email });
      setMsg(res.message);
      setStep('reset');
    } catch (e: any) {
      setErr(e?.message || 'Could not request reset.');
    }
  }

  async function applyReset(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    try {
      const res = await api.post<{ message: string }>('/auth/reset-password', {
        email,
        token,
        password,
        password_confirmation: passwordConfirmation,
      });
      setMsg(res.message);
      setStep('done');
    } catch (e: any) {
      setErr(e?.message || 'Reset failed.');
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-12 px-4">
      <div className="mx-auto max-w-md rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
        <h1 className="text-2xl font-semibold text-[#0F172A]">Reset your password</h1>
        {msg && <div className="rounded-xl bg-blue-50 p-3 text-xs text-[#0F172A]">{msg}</div>}
        {err && <div className="rounded-xl bg-rose-50 p-3 text-xs text-[#E11D48]">{err}</div>}

        {step === 'request' && (
          <form onSubmit={requestReset} className="space-y-4">
            <div>
              <label htmlFor="fp-email" className="block text-xs font-semibold text-[#0F172A]">
                Account Email <span className="text-[#E11D48]">*</span>
              </label>
              <input id="fp-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Send Reset Instructions
            </GalaxyButton>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={applyReset} className="space-y-3">
            <div>
              <label htmlFor="fp-token" className="block text-xs font-semibold text-[#0F172A]">
                Reset Token <span className="text-[#E11D48]">*</span>
              </label>
              <input id="fp-token" required value={token} onChange={(e) => setToken(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="fp-pass" className="block text-xs font-semibold text-[#0F172A]">
                New Password <span className="text-[#E11D48]">*</span>
              </label>
              <input id="fp-pass" required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <div>
              <label htmlFor="fp-pass2" className="block text-xs font-semibold text-[#0F172A]">
                Confirm New Password <span className="text-[#E11D48]">*</span>
              </label>
              <input id="fp-pass2" required type="password" value={passwordConfirmation} onChange={(e) => setPasswordConfirmation(e.target.value)} className="mt-1 h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            </div>
            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Update Password
            </GalaxyButton>
          </form>
        )}

        {step === 'done' && (
          <GalaxyButton href="/sign-in" variant="gradient" size="sm" className="w-full">
            Go to Sign in
          </GalaxyButton>
        )}

        <p className="text-center text-xs text-[#64748B]">
          <Link href="/sign-in" className="text-[#1D4ED8] hover:underline">Back to Sign in</Link>
        </p>
      </div>
    </div>
  );
}
