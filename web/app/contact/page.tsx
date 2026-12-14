'use client';

import { useState } from 'react';
import { api } from '@/lib/api/client';
import { SITE } from '@/lib/data/site';
import { GalaxyButton } from '@/components/galaxy-button';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await api.post('/inquiries', { type: 'contact', name, email, message });
    setDone(true);
  }

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-3xl grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="md:col-span-5 space-y-3">
          <span className="brand-pill">Contact</span>
          <h1 className="text-3xl font-semibold text-[#0F172A]">Talk to {SITE.name}</h1>
          <p className="text-sm text-[#64748B]">Email: {SITE.email}</p>
          {SITE.phone !== '+00 00000 00000' && <p className="text-sm text-[#64748B]">Phone: {SITE.phone}</p>}
          {SITE.address !== 'TODO_ADDRESS' && <p className="text-sm text-[#64748B]">Address: {SITE.address}</p>}
          <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-[#1D4ED8] hover:underline">
            Message us on WhatsApp →
          </a>
        </div>

        <div className="md:col-span-7">
          {done ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
              Message sent! We will respond at {SITE.email}.
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-2xl border border-[#DDE3EE] bg-white p-6 shadow-sm space-y-4">
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" className="h-12 w-full rounded-xl border border-[#8190A7] px-3.5 text-sm" />
              <textarea required value={message} onChange={(e) => setMessage(e.target.value)} rows={4} placeholder="How can we help?" className="w-full rounded-xl border border-[#8190A7] p-3.5 text-sm" />
              <GalaxyButton type="submit" variant="gradient" size="default" className="w-full">
                Send Message
              </GalaxyButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
