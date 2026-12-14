'use client';

import { useState } from 'react';
import { Award, Download, Search } from 'lucide-react';
import { API_BASE_URL, api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

interface CertData {
  verification_code: string;
  recipient_name: string;
  achievement: string;
  issued_at: string;
  tournament?: { title: string; sport: string; city: string } | null;
}

export default function CertificateVerifyPage() {
  const [code, setCode] = useState('');
  const [cert, setCert] = useState<CertData | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setErr(null);
    setCert(null);
    try {
      const res = await api.get<{ data: CertData }>(`/certificates/${encodeURIComponent(code.trim())}`);
      setCert(res.data);
    } catch {
      setErr('No verified certificate found for that code.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-12 px-4">
      <div className="mx-auto max-w-xl space-y-6">
        <div>
          <span className="brand-pill">Certificate Verification</span>
          <h1 className="mt-2 text-2xl font-semibold text-[#0F172A] sm:text-3xl">
            Verify a Peers Sports Certificate
          </h1>
          <p className="mt-1 text-sm text-[#64748B]">
            Enter the verification code printed on your digital certificate (issuing is managed in the mobile app).
          </p>
        </div>

        <form onSubmit={verify} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
          <div>
            <label htmlFor="cert-code" className="block text-xs font-semibold text-[#0F172A]">
              Verification Code <span className="text-[#E11D48]">*</span>
            </label>
            <div className="mt-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
                <input
                  id="cert-code"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="e.g. PS-2026-DEMO01"
                  className="h-12 w-full rounded-xl border border-[#8190A7] pl-10 pr-3 text-sm"
                />
              </div>
              <GalaxyButton type="submit" variant="gradient" size="sm" disabled={loading}>
                {loading ? 'Checking...' : 'Verify'}
              </GalaxyButton>
            </div>
          </div>
        </form>

        {err && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-[#E11D48]">{err}</div>}

        {cert && (
          <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-emerald-700 font-semibold text-sm">
              <Award className="h-5 w-5" /> Verified Official Certificate
            </div>
            <div className="space-y-1 text-sm">
              <div><strong>Recipient:</strong> {cert.recipient_name}</div>
              <div><strong>Achievement:</strong> {cert.achievement}</div>
              {cert.tournament && (
                <div><strong>Event:</strong> {cert.tournament.title} ({cert.tournament.sport} · {cert.tournament.city})</div>
              )}
              <div><strong>Code:</strong> {cert.verification_code}</div>
            </div>
            <a
              href={`${API_BASE_URL}/certificates/${encodeURIComponent(cert.verification_code)}/pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
