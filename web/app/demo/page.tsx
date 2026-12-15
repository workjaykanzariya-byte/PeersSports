'use client';

import { useState } from 'react';
import { api } from '@/lib/api/client';
import { GalaxyButton } from '@/components/galaxy-button';

export default function DemoPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [organisation, setOrganisation] = useState('');
  const [sport, setSport] = useState('Cricket');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/inquiries', {
      type: 'demo',
      name,
      email,
      phone,
      organisation,
      sport,
      message: '20-minute demo request',
    });
    setDone(true);
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-xl">
        <span className="brand-pill">Book a Demo</span>
        <h1 className="mt-3 text-3xl font-semibold text-[#0F172A]">Schedule a 20-Minute Demo</h1>
        <p className="mt-2 text-sm text-[#64748B]">
          See how Peers Sports powers tournaments, registrations, live scoring, and player auctions.
        </p>

        {done ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 space-y-4">
            <p className="text-sm font-medium">Demo request received! Our team will reach out shortly.</p>
            {process.env.NEXT_PUBLIC_DEMO_CALENDAR_URL && (
              <div>
                <a
                  href={process.env.NEXT_PUBLIC_DEMO_CALENDAR_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center justify-center rounded-full bg-[#0F172A] px-5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Pick a Google Calendar Slot →
                </a>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 rounded-2xl border border-[#DDE3EE] bg-white p-6 sm:p-8 shadow-sm space-y-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Work Email" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone / WhatsApp" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input value={organisation} onChange={(e) => setOrganisation(e.target.value)} placeholder="Club / Academy / Association" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <input value={sport} onChange={(e) => setSport(e.target.value)} placeholder="Primary Sport" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
            <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
              Request Demo
            </GalaxyButton>
          </form>
        )}
      </div>
    </div>
  );
}
