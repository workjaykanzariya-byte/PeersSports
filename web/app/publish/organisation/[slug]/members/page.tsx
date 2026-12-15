'use client';

import { use, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Copy, QrCode, Trash2, UserPlus } from 'lucide-react';
import QRCode from 'qrcode';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';
import { RequireAuth } from '@/components/site/RequireAuth';
import { EmptyState, ErrorRetry, LoadingCards } from '@/components/ui/StateViews';

interface MemberRow {
  id: number;
  name: string;
  email: string;
  handle: string | null;
  athlete_id: string | null;
  role: string;
}

export default function OrgMembersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [newRole, setNewRole] = useState('member');
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [inviteQr, setInviteQr] = useState<string>('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!inviteUrl) {
      setInviteQr('');
      return;
    }
    QRCode.toDataURL(inviteUrl, { width: 160, margin: 1 })
      .then(setInviteQr)
      .catch(() => setInviteQr(''));
  }, [inviteUrl]);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['org-members', slug, q, roleFilter],
    queryFn: () => {
      const p = new URLSearchParams();
      if (q) p.set('q', q);
      if (roleFilter) p.set('role', roleFilter);
      return api.get<{ data: MemberRow[]; join_code: string | null; my_role: string | null }>(
        `/organisations/${slug}/members?${p.toString()}`
      );
    },
  });

  const canManage = data?.my_role === 'owner' || data?.my_role === 'admin';

  async function addDirect(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      const res = await api.post<{ message: string }>(`/organisations/${slug}/members`, {
        identifier,
        role: newRole,
      });
      setIdentifier('');
      setMsg(res.message);
      refetch();
    } catch (err: any) {
      setMsg(err?.message || 'Could not add member.');
    }
  }

  async function changeRole(userId: number, role: string) {
    setMsg(null);
    try {
      await api.patch(`/organisations/${slug}/members/${userId}`, { role });
      refetch();
    } catch (err: any) {
      setMsg(err?.message || 'Could not update role.');
    }
  }

  async function removeMember(userId: number) {
    setMsg(null);
    try {
      await api.del(`/organisations/${slug}/members/${userId}`);
      refetch();
    } catch (err: any) {
      setMsg(err?.message || 'Could not remove member.');
    }
  }

  async function generateInvite() {
    setMsg(null);
    try {
      const res = await api.post<{ data: { code: string } }>(`/organisations/${slug}/invitations`, {
        role: 'member',
      });
      const url = `${window.location.origin}/communities?code=${res.data.code}`;
      setInviteUrl(url);
    } catch (err: any) {
      setMsg(err?.message || 'Could not create invite link.');
    }
  }

  return (
    <RequireAuth>
    <div className="bg-[#F8FAFC] min-h-screen py-10 px-4">
      <div className="shell space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="brand-pill">Organisation Members</span>
            <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">Manage Members</h1>
          </div>
          {data?.join_code && (
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#DDE3EE] bg-white px-4 py-3 text-xs">
              <div>
                <div className="text-[#64748B]">Join Code</div>
                <div className="font-bold text-[#1D4ED8] text-sm">{data.join_code}</div>
              </div>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(data.join_code || '')}
                className="inline-flex items-center gap-1 rounded-full border border-[#DDE3EE] px-3 py-1.5 font-semibold"
              >
                <Copy className="h-3.5 w-3.5" /> Copy
              </button>
              {canManage && (
                <button
                  type="button"
                  onClick={generateInvite}
                  className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-3 py-1.5 font-semibold text-white"
                >
                  <QrCode className="h-3.5 w-3.5" /> Invite Link
                </button>
              )}
            </div>
          )}
        </div>

        {inviteUrl && (
          <div className="rounded-2xl border border-[#1D4ED8]/30 bg-blue-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-xs break-all">
              <div className="font-semibold text-[#0F172A]">Shareable Invite Link</div>
              <div className="text-[#1D4ED8]">{inviteUrl}</div>
            </div>
            {inviteQr && (
              <img
                src={inviteQr}
                alt="Invite QR Code"
                className="h-24 w-24 rounded-xl border border-[#DDE3EE] bg-white p-1"
              />
            )}
          </div>
        )}

        {msg && <div className="rounded-xl border border-[#1D4ED8]/30 bg-blue-50 p-3 text-sm">{msg}</div>}

        {canManage && (
          <form onSubmit={addDirect} className="rounded-2xl border border-[#DDE3EE] bg-white p-5 shadow-sm grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
            <div className="sm:col-span-6">
              <label htmlFor="add-ident" className="block text-xs font-semibold text-[#0F172A]">
                Add Member (Handle, Athlete ID PS-XXXXXX, or Email) <span className="text-[#E11D48]">*</span>
              </label>
              <input
                id="add-ident"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="@handle, PS-123456, or email"
                className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="add-role" className="block text-xs font-semibold text-[#0F172A]">Role</label>
              <select id="add-role" value={newRole} onChange={(e) => setNewRole(e.target.value)} className="mt-1 h-11 w-full rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
                <option value="member">Member</option>
                <option value="scorer">Scorer</option>
                <option value="moderator">Moderator</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <GalaxyButton type="submit" variant="gradient" size="sm" className="w-full">
                <UserPlus className="h-4 w-4 mr-1" /> Add Member
              </GalaxyButton>
            </div>
          </form>
        )}

        <div className="flex flex-wrap gap-3 rounded-2xl border border-[#DDE3EE] bg-white p-4">
          <div className="flex-1 min-w-[200px]">
            <label htmlFor="search-mem" className="sr-only">Search members</label>
            <input
              id="search-mem"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by name, handle, or Athlete ID..."
              className="h-11 w-full rounded-xl border border-[#8190A7] px-3 text-sm"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-11 rounded-xl border border-[#8190A7] bg-white px-3 text-sm">
            <option value="">All Roles</option>
            <option value="owner">Owner</option>
            <option value="admin">Admin</option>
            <option value="moderator">Moderator</option>
            <option value="scorer">Scorer</option>
            <option value="member">Member</option>
          </select>
        </div>

        {isLoading ? (
          <LoadingCards count={3} />
        ) : isError ? (
          <ErrorRetry message="Could not load members (must be a member of this organisation)." onRetry={() => refetch()} />
        ) : (data?.data ?? []).length === 0 ? (
          <EmptyState title="No members match your search" />
        ) : (
          <div className="rounded-2xl border border-[#DDE3EE] bg-white divide-y divide-[#E2E8F0]">
            {data!.data.map((m) => (
              <div key={m.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 text-sm">
                <div>
                  <div className="font-semibold text-[#0F172A]">{m.name}</div>
                  <div className="text-xs text-[#64748B]">
                    @{m.handle || 'no-handle'} · {m.athlete_id || 'No Athlete ID'} · {m.email}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canManage && m.role !== 'owner' ? (
                    <>
                      <select
                        value={m.role}
                        onChange={(e) => changeRole(m.id, e.target.value)}
                        className="h-9 rounded-lg border border-[#8190A7] bg-white px-2 text-xs font-semibold"
                      >
                        <option value="admin">Admin</option>
                        <option value="moderator">Moderator</option>
                        <option value="scorer">Scorer</option>
                        <option value="member">Member</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeMember(m.id)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 text-[#E11D48] hover:bg-rose-50"
                        aria-label={`Remove ${m.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-xs font-semibold uppercase text-[#1D4ED8]">
                      {m.role}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </RequireAuth>
  );
}
