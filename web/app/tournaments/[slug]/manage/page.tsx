'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, Download, Copy, Smartphone, Trash2 } from 'lucide-react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { ErrorRetry } from '@/components/ui/StateViews';

const SECTIONS = [
  'Registration',
  'Registration settings',
  'Categories',
  'Teams',
  'Check-in',
  'Draws',
  'Matches',
  'Schedule',
  'Areas',
] as const;

export default function OrganiserDeskPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [section, setSection] = useState<(typeof SECTIONS)[number]>('Registration');
  const [regFilter, setRegFilter] = useState('all');
  const [msg, setMsg] = useState<string | null>(null);

  // Forms state
  const [passName, setPassName] = useState('Team Pass');
  const [passType, setPassType] = useState('team');
  const [passFee, setPassFee] = useState(0);
  const [catName, setCatName] = useState('');
  const [catType, setCatType] = useState('team');
  const [catFee, setCatFee] = useState(500);
  const [groupName, setGroupName] = useState('Group A');
  const [qualifiers, setQualifiers] = useState(2);
  const [teamName, setTeamName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [teamClub, setTeamClub] = useState('');
  const [checkCode, setCheckCode] = useState('');
  const [checkSearch, setCheckSearch] = useState('');
  const [drawFormat, setDrawFormat] = useState('knockout');
  const [matchLength, setMatchLength] = useState(45);
  const [parallel, setParallel] = useState(2);
  const [schedulePreview, setSchedulePreview] = useState<any[] | null>(null);
  const [courtName, setCourtName] = useState('');
  const [dragMatchId, setDragMatchId] = useState<number | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['manage-desk', slug],
    queryFn: () => api.get<any>(`/tournaments/${slug}/manage`),
    retry: false,
  });

  if (isLoading) return <div className="shell py-12"><div className="h-72 animate-pulse rounded-2xl bg-slate-100" /></div>;
  if (isError || !data?.tournament) {
    return (
      <div className="shell max-w-xl py-16 space-y-4">
        <ErrorRetry message="Sign in as tournament staff (Owner/Admin/Moderator/Scorer) to access Organiser Desk." onRetry={() => refetch()} />
        <div className="text-center">
          <GalaxyButton href={`/sign-in?redirect=${encodeURIComponent(`/tournaments/${slug}/manage`)}`} variant="gradient" size="sm">
            Sign in
          </GalaxyButton>
        </div>
      </div>
    );
  }

  const t = data.tournament;
  const regs: any[] = data.registrations ?? [];
  const filteredRegs = regs.filter((r) => {
    if (regFilter === 'pending') return r.status === 'pending_payment' && r.payment_status !== 'submitted';
    if (regFilter === 'submitted') return r.payment_status === 'submitted';
    if (regFilter === 'confirmed') return r.status === 'confirmed';
    return true;
  });

  function exportCsv() {
    const header = ['ID', 'Name', 'Email', 'Phone', 'Category', 'Status', 'Payment', 'PassCode'];
    const rows = filteredRegs.map((r) => [
      r.id, r.participant_name, r.email, r.phone, r.category?.name || '', r.status, r.payment_status, r.pass_code || '',
    ]);
    const csv = [header, ...rows].map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-registrations.csv`;
    a.click();
  }

  function copyTsv() {
    const rows = filteredRegs.map((r) => `${r.participant_name}\t${r.email}\t${r.phone}\t${r.status}\t${r.pass_code || ''}`).join('\n');
    navigator.clipboard?.writeText(rows);
    setMsg('Copied table rows for spreadsheets!');
  }

  const checklist = [
    { label: 'Categories configured', done: (t.categories?.length ?? 0) > 0 },
    { label: 'Teams or entries added', done: (data.teams?.length ?? 0) > 0 || regs.some((r) => r.status === 'confirmed') },
    { label: 'Draws generated', done: (t.fixtures?.length ?? 0) > 0 },
    { label: 'Schedule & courts set', done: Boolean(data.schedule) || (data.courts?.length ?? 0) > 0 },
  ];

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8 px-4">
      <div className="shell space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <Link href={`/tournaments/${slug}`} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
              ← Public Tournament Page
            </Link>
            <h1 className="mt-1 text-2xl font-semibold text-[#0F172A]">Organiser Desk · {t.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href={`/tournaments/${slug}/overlay-settings`} className="rounded-full border border-[#DDE3EE] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8]">
              Overlay Settings
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-[#1D4ED8]/20 bg-blue-50 p-4 flex items-center gap-3 text-xs text-[#0F172A]">
          <Smartphone className="h-5 w-5 shrink-0 text-[#1D4ED8]" />
          <span>
            <strong>Note:</strong> Live ball-by-ball and point-by-point scoring happens in the <strong>Peers Sports mobile app</strong>.
          </span>
        </div>

        <div className="rounded-2xl border border-[#DDE3EE] bg-white p-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {checklist.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 className={`h-4 w-4 shrink-0 ${item.done ? 'text-emerald-600' : 'text-slate-300'}`} />
              <span className={item.done ? 'text-[#0F172A]' : 'text-[#64748B]'}>{item.label}</span>
            </div>
          ))}
        </div>

        {msg && <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 p-3 text-sm">{msg}</div>}

        {/* Mobile tabs */}
        <div className="flex lg:hidden gap-2 overflow-x-auto pb-2">
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSection(s)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                section === s ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#DDE3EE] text-[#64748B]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Desktop sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-1.5">
            {SECTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSection(s)}
                className={`w-full rounded-xl px-4 py-2.5 text-left text-sm font-medium transition ${
                  section === s ? 'bg-[#0F172A] text-white' : 'bg-white border border-[#DDE3EE] text-[#0F172A] hover:border-[#1D4ED8]'
                }`}
              >
                {s}
              </button>
            ))}
          </aside>

          <div className="lg:col-span-9 rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-5">
            {section === 'Registration' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { k: 'all', l: 'All' },
                      { k: 'pending', l: 'Pending' },
                      { k: 'submitted', l: 'Payment submitted' },
                      { k: 'confirmed', l: 'Confirmed' },
                    ].map((f) => (
                      <button
                        key={f.k}
                        type="button"
                        onClick={() => setRegFilter(f.k)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          regFilter === f.k ? 'bg-[#1D4ED8] text-white' : 'bg-[#F1F5F9] text-[#64748B]'
                        }`}
                      >
                        {f.l}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1.5 text-xs font-semibold">
                      <Download className="h-3.5 w-3.5" /> CSV
                    </button>
                    <button type="button" onClick={copyTsv} className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1.5 text-xs font-semibold">
                      <Copy className="h-3.5 w-3.5" /> Copy
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#E2E8F0]">
                  {filteredRegs.map((r) => (
                    <div key={r.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                      <div>
                        <div className="font-semibold text-[#0F172A]">{r.participant_name} {r.team_name ? `(${r.team_name})` : ''}</div>
                        <div className="text-xs text-[#64748B]">{r.email} · {r.phone} · {r.payment_status}</div>
                        {r.payment_proof_url && (
                          <a href={r.payment_proof_url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#1D4ED8] underline">
                            View payment proof
                          </a>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await api.post(`/tournaments/${slug}/manage/registrations/${r.id}`, { action: 'approve' });
                            refetch();
                          }}
                          className="rounded-full bg-emerald-600 px-3 py-1 text-xs font-semibold text-white"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.post(`/tournaments/${slug}/manage/registrations/${r.id}`, { action: 'reject' });
                            refetch();
                          }}
                          className="rounded-full border border-rose-200 px-3 py-1 text-xs font-semibold text-[#E11D48]"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'Registration settings' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Pass Types (Team / Visitor / VIP)</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post(`/tournaments/${slug}/manage/pass-types`, { name: passName, type: passType, fee: Number(passFee) });
                    setMsg('Pass type saved.');
                    refetch();
                  }}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">Pass Name <span className="text-[#E11D48]">*</span></label>
                    <input required value={passName} onChange={(e) => setPassName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Type</label>
                    <select value={passType} onChange={(e) => setPassType(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                      <option value="team">Team</option>
                      <option value="visitor">Visitor</option>
                      <option value="vip">VIP</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Fee (INR)</label>
                    <input type="number" min={0} value={passFee} onChange={(e) => setPassFee(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">Add Pass</GalaxyButton>
                </form>
                <div className="divide-y divide-[#E2E8F0] text-sm">
                  {(data.pass_types ?? []).map((p: any) => (
                    <div key={p.id} className="py-2 flex justify-between">
                      <span>{p.name} ({p.type})</span>
                      <span className="font-semibold">₹{p.fee}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'Categories' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Categories</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post(`/tournaments/${slug}/manage/categories`, { name: catName, entry_type: catType, entry_fee: Number(catFee) });
                    setCatName('');
                    refetch();
                  }}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">Category Name <span className="text-[#E11D48]">*</span></label>
                    <input required value={catName} onChange={(e) => setCatName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Type</label>
                    <select value={catType} onChange={(e) => setCatType(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                      <option value="individual">Individual</option>
                      <option value="doubles">Doubles</option>
                      <option value="team">Team</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Fee</label>
                    <input type="number" min={0} value={catFee} onChange={(e) => setCatFee(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">Add Category</GalaxyButton>
                </form>
                <div className="divide-y divide-[#E2E8F0] text-sm">
                  {(t.categories ?? []).map((c: any) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between">
                      <span>{c.name} ({c.entry_type} · ₹{c.entry_fee})</span>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.del(`/tournaments/${slug}/manage/categories/${c.id}`);
                          refetch();
                        }}
                        className="text-[#E11D48]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'Teams' && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold">Groups &amp; Teams</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post(`/tournaments/${slug}/manage/groups`, { name: groupName, qualifiers_count: Number(qualifiers) });
                    refetch();
                  }}
                  className="flex flex-wrap gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">Group Name</label>
                    <input value={groupName} onChange={(e) => setGroupName(e.target.value)} className="mt-1 h-11 rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Qualifiers</label>
                    <input type="number" min={1} value={qualifiers} onChange={(e) => setQualifiers(Number(e.target.value))} className="mt-1 h-11 w-24 rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="white-gradient" size="sm">Add Group</GalaxyButton>
                </form>

                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post(`/tournaments/${slug}/manage/teams`, { name: teamName, short_code: teamCode, city_or_club: teamClub });
                    setTeamName('');
                    setTeamCode('');
                    setTeamClub('');
                    refetch();
                  }}
                  className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">Team Name <span className="text-[#E11D48]">*</span></label>
                    <input required value={teamName} onChange={(e) => setTeamName(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Short Code</label>
                    <input value={teamCode} onChange={(e) => setTeamCode(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">City / Club</label>
                    <input value={teamClub} onChange={(e) => setTeamClub(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">Add Team</GalaxyButton>
                </form>

                <div className="divide-y divide-[#E2E8F0] text-sm">
                  {(data.teams ?? []).map((tm: any) => (
                    <div key={tm.id} className="py-2 flex justify-between">
                      <span className="font-medium">{tm.name} ({tm.short_code})</span>
                      <span className="text-xs text-[#64748B]">{tm.city_or_club || '—'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section === 'Check-in' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">QR Pass Check-in</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    try {
                      await api.post(`/tournaments/${slug}/manage/check-in`, { pass_code: checkCode });
                      setMsg(`Checked in ${checkCode}!`);
                      setCheckCode('');
                      refetch();
                    } catch (err: any) {
                      setMsg(err?.message || 'Pass code not found.');
                    }
                  }}
                  className="flex flex-wrap gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">Pass Code <span className="text-[#E11D48]">*</span></label>
                    <input required value={checkCode} onChange={(e) => setCheckCode(e.target.value)} placeholder="PS-XXXXXXXX" className="mt-1 h-11 rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">Check In</GalaxyButton>
                </form>

                <input
                  value={checkSearch}
                  onChange={(e) => setCheckSearch(e.target.value)}
                  placeholder="Search confirmed entries by name, email, or phone..."
                  className="h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
                />
                <div className="divide-y divide-[#E2E8F0] text-sm">
                  {regs
                    .filter((r) => r.status === 'confirmed')
                    .filter((r) => `${r.participant_name} ${r.email} ${r.phone}`.toLowerCase().includes(checkSearch.toLowerCase()))
                    .map((r) => (
                      <div key={r.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div>
                          <div className="font-semibold">{r.participant_name}</div>
                          <div className="text-xs text-[#64748B]">Pass: {r.pass_code || '—'}</div>
                        </div>
                        <div className="flex items-center gap-3">
                          {r.pass_code && (
                            <img
                              src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&data=${encodeURIComponent(r.pass_code)}`}
                              alt="QR Pass"
                              className="h-10 w-10 rounded border"
                            />
                          )}
                          <span className={`text-xs font-semibold ${r.checked_in_at ? 'text-emerald-600' : 'text-[#64748B]'}`}>
                            {r.checked_in_at ? 'Checked In' : 'Not Checked In'}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {section === 'Draws' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Generate Draws</h2>
                <div className="flex flex-wrap gap-3 items-end">
                  <div>
                    <label className="block text-xs font-semibold">Draw Format</label>
                    <select value={drawFormat} onChange={(e) => setDrawFormat(e.target.value)} className="mt-1 h-11 rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                      <option value="knockout">Knockout</option>
                      <option value="round_robin">Round Robin</option>
                      <option value="group_knockout">Group + Knockout</option>
                    </select>
                  </div>
                  <GalaxyButton
                    variant="gradient"
                    size="sm"
                    onClick={async () => {
                      try {
                        await api.post(`/tournaments/${slug}/manage/draws`, {
                          category_id: t.categories?.[0]?.id,
                          draw_format: drawFormat,
                        });
                        setMsg('Draws generated!');
                        refetch();
                      } catch (err: any) {
                        setMsg(err?.message || 'Need at least 2 teams.');
                      }
                    }}
                  >
                    Generate Matches
                  </GalaxyButton>
                </div>
              </div>
            )}

            {section === 'Matches' && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold">Matches</h2>
                {(t.fixtures ?? []).map((m: any) => (
                  <div key={m.id} className="rounded-xl border border-[#DDE3EE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
                    <div>
                      <div className="text-xs font-semibold text-[#1D4ED8]">{m.round_name} · #{m.match_number}</div>
                      <div className="font-semibold">{m.participant_a_name} vs {m.participant_b_name}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        defaultValue={m.court_name || 'Court 1'}
                        onBlur={async (e) => {
                          await api.patch(`/tournaments/${slug}/manage/matches/${m.id}`, {
                            court_name: e.target.value,
                            participant_a_name: m.participant_a_name,
                            participant_b_name: m.participant_b_name,
                          });
                          refetch();
                        }}
                        className="h-9 w-28 rounded-lg border border-[#8190A7] px-2 text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section === 'Schedule' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Schedule Builder (Clash-Checked)</h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold">Match Length (minutes)</label>
                    <input type="number" min={10} value={matchLength} onChange={(e) => setMatchLength(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Parallel Matches</label>
                    <input type="number" min={1} value={parallel} onChange={(e) => setParallel(Number(e.target.value))} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                </div>
                <div className="flex gap-3">
                  <GalaxyButton
                    variant="white-gradient"
                    size="sm"
                    onClick={async () => {
                      const res = await api.post<{ preview: any[] }>(`/tournaments/${slug}/manage/schedule`, {
                        match_length_minutes: Number(matchLength),
                        parallel_matches: Number(parallel),
                        apply: false,
                      });
                      setSchedulePreview(res.preview);
                    }}
                  >
                    Preview Schedule
                  </GalaxyButton>
                  <GalaxyButton
                    variant="gradient"
                    size="sm"
                    onClick={async () => {
                      await api.post(`/tournaments/${slug}/manage/schedule`, {
                        match_length_minutes: Number(matchLength),
                        parallel_matches: Number(parallel),
                        apply: true,
                      });
                      setMsg('Schedule applied!');
                      refetch();
                    }}
                  >
                    Apply Schedule
                  </GalaxyButton>
                </div>
                {schedulePreview && (
                  <div className="divide-y divide-[#E2E8F0] text-xs">
                    {schedulePreview.map((p) => (
                      <div key={p.id} className="py-2 flex justify-between">
                        <span>#{p.match_number}: {p.participant_a_name} vs {p.participant_b_name}</span>
                        <span>{p.court_name} · {new Date(p.scheduled_at).toLocaleTimeString()}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {section === 'Areas' && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Areas / Grounds (Drag match onto a ground)</h2>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await api.post(`/tournaments/${slug}/manage/courts`, { name: courtName });
                    setCourtName('');
                    refetch();
                  }}
                  className="flex gap-3 items-end"
                >
                  <div>
                    <label className="block text-xs font-semibold">New Ground / Court <span className="text-[#E11D48]">*</span></label>
                    <input required value={courtName} onChange={(e) => setCourtName(e.target.value)} placeholder="e.g. Center Court" className="mt-1 h-11 rounded-xl border border-[#8190A7] px-3 text-sm" />
                  </div>
                  <GalaxyButton type="submit" variant="gradient" size="sm">Add Ground</GalaxyButton>
                </form>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {(data.courts?.length ? data.courts : [{ id: 0, name: 'Court 1' }, { id: 1, name: 'Court 2' }]).map((c: any) => (
                    <div
                      key={c.id}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={async () => {
                        if (!dragMatchId) return;
                        const m = (t.fixtures ?? []).find((x: any) => x.id === dragMatchId);
                        if (!m) return;
                        await api.patch(`/tournaments/${slug}/manage/matches/${m.id}`, {
                          court_name: c.name,
                          participant_a_name: m.participant_a_name,
                          participant_b_name: m.participant_b_name,
                        });
                        setDragMatchId(null);
                        refetch();
                      }}
                      className="rounded-xl border-2 border-dashed border-[#DDE3EE] p-4 space-y-2"
                    >
                      <div className="text-xs font-semibold uppercase text-[#1D4ED8]">{c.name}</div>
                      {(t.fixtures ?? [])
                        .filter((m: any) => (m.court_name || 'Court 1') === c.name)
                        .map((m: any) => (
                          <div
                            key={m.id}
                            draggable
                            onDragStart={() => setDragMatchId(m.id)}
                            className="cursor-move rounded-lg border border-[#DDE3EE] bg-[#F8FAFC] p-2.5 text-xs font-medium"
                          >
                            #{m.match_number}: {m.participant_a_name} vs {m.participant_b_name}
                          </div>
                        ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
