'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Copy } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { ErrorRetry } from '@/components/ui/StateViews';

const OVERLAY_TYPES = [
  { key: 'match', label: 'Match / Cricket Scorebug' },
  { key: 'set-match', label: 'Set Match (Badminton / Tennis)' },
  { key: 'football', label: 'Football' },
  { key: 'volleyball', label: 'Volleyball' },
  { key: 'basketball', label: 'Basketball' },
  { key: 'standings', label: 'Standings' },
];

export default function OverlaySettingsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['overlay-settings', slug],
    queryFn: () => api.get<any>(`/tournaments/${slug}/overlay`),
  });

  const [style, setStyle] = useState('classic');
  const [primary, setPrimary] = useState('#1D4ED8');
  const [accent, setAccent] = useState('#E11D48');
  const [position, setPosition] = useState('bottom-left');
  const [delay, setDelay] = useState(0);
  const [sponsors, setSponsors] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (data?.settings) {
      setStyle(data.settings.cricket_style || 'classic');
      setPrimary(data.settings.primary_color || '#1D4ED8');
      setAccent(data.settings.accent_color || '#E11D48');
      setPosition(data.settings.position || 'bottom-left');
      setDelay(data.settings.stream_delay_seconds || 0);
      if (Array.isArray(data.settings.sponsors)) {
        setSponsors(data.settings.sponsors.join(', '));
      }
    }
  }, [data]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);
    await api.patch(`/tournaments/${slug}/overlay`, {
      cricket_style: style,
      primary_color: primary,
      accent_color: accent,
      position,
      stream_delay_seconds: Number(delay),
      sponsors: sponsors.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setSaved(true);
  }

  if (isLoading) return <div className="shell py-12"><div className="h-64 max-w-2xl animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError) return <div className="shell max-w-2xl py-12"><ErrorRetry onRetry={() => refetch()} /></div>;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link href={`/tournaments/${slug}/manage`} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
            ← Back to Organiser Desk
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A]">OBS Overlay Settings</h1>
        </div>

        {saved && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">Overlay settings saved!</div>}

        <form onSubmit={save} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="ov-style" className="block text-xs font-semibold">Cricket Scorebug Style</label>
              <select id="ov-style" value={style} onChange={(e) => setStyle(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                <option value="classic">Classic Broadcast Bar</option>
                <option value="broadcast">Pro Split Scorebug</option>
                <option value="minimal">Minimal Compact Pill</option>
              </select>
            </div>
            <div>
              <label htmlFor="ov-pos" className="block text-xs font-semibold">Overlay Position</label>
              <select id="ov-pos" value={position} onChange={(e) => setPosition(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="top-left">Top Left</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="ov-pri" className="block text-xs font-semibold">Primary Color</label>
              <input id="ov-pri" type="color" value={primary} onChange={(e) => setPrimary(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] p-1" />
            </div>
            <div>
              <label htmlFor="ov-acc" className="block text-xs font-semibold">Accent Color</label>
              <input id="ov-acc" type="color" value={accent} onChange={(e) => setAccent(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] p-1" />
            </div>
            <div>
              <label htmlFor="ov-delay" className="block text-xs font-semibold">Stream Delay (sec)</label>
              <input id="ov-delay" type="number" min={0} max={300} value={delay} onChange={(e) => setDelay(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
            </div>
          </div>

          <div>
            <label htmlFor="ov-spon" className="block text-xs font-semibold">Sponsors (comma separated)</label>
            <input id="ov-spon" value={sponsors} onChange={(e) => setSponsors(e.target.value)} placeholder="Sponsor A, Sponsor B" className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
          </div>

          <GalaxyButton type="submit" variant="gradient" size="sm">Save Settings</GalaxyButton>
        </form>

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-3">
          <h2 className="text-base font-semibold text-[#0F172A]">OBS Browser Source URLs</h2>
          {OVERLAY_TYPES.map((ot) => {
            const url = `${origin}/overlays/tournament/${slug}?type=${ot.key}`;
            return (
              <div key={ot.key} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-[#DDE3EE] p-3 text-xs">
                <div>
                  <div className="font-semibold text-[#0F172A]">{ot.label}</div>
                  <div className="text-[#64748B] break-all">{url}</div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => navigator.clipboard?.writeText(url)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1 font-semibold"
                  >
                    <Copy className="h-3 w-3" /> Copy
                  </button>
                  <Link href={`/overlays/tournament/${slug}?type=${ot.key}`} target="_blank" className="rounded-full bg-[#0F172A] px-3 py-1 font-semibold text-white">
                    Open
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
