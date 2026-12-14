'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Search } from 'lucide-react';
import { api } from '@/lib/api/client';
import { EmptyState, ErrorRetry } from '@/components/ui/StateViews';

interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
}

const HELP_TOPICS = [
  { title: 'Create a Tournament', desc: 'Set up categories, dates, venues, and payment options.', href: '/publish/tournament' },
  { title: 'Browse Tournaments', desc: 'Find live, upcoming, and completed events across 14 sports.', href: '/tournaments' },
  { title: 'Player Auctions', desc: 'Run real-time franchise auctions with virtual purses.', href: '/auctions' },
  { title: 'Contact Support', desc: 'Reach the Peers Sports team or book a 20-minute demo.', href: '/contact' },
];

export default function HelpPage() {
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => api.get<{ data: FaqItem[] }>('/faqs'),
  });

  const filtered = (data?.data ?? []).filter(
    (f) =>
      f.question.toLowerCase().includes(q.toLowerCase()) ||
      f.answer.toLowerCase().includes(q.toLowerCase()) ||
      f.category.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="bg-[#F8FAFC] min-h-screen py-12 px-4">
      <div className="shell max-w-3xl space-y-6">
        <div>
          <span className="brand-pill">Help Centre</span>
          <h1 className="mt-2 text-3xl font-semibold text-[#0F172A]">Frequently Asked Questions</h1>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {HELP_TOPICS.map((t) => (
            <Link key={t.title} href={t.href} className="rounded-2xl border border-[#DDE3EE] bg-white p-4 shadow-sm hover:border-[#1D4ED8]">
              <div className="text-sm font-semibold text-[#0F172A]">{t.title}</div>
              <div className="mt-1 text-xs text-[#64748B]">{t.desc}</div>
            </Link>
          ))}
        </div>

        <div className="relative">
          <label htmlFor="help-search" className="sr-only">Search help articles</label>
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
          <input
            id="help-search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search help articles..."
            className="h-12 w-full rounded-xl border border-[#8190A7] bg-white pl-10 pr-4 text-sm"
          />
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white border border-[#DDE3EE]" />)}
          </div>
        ) : isError ? (
          <ErrorRetry message="Could not load FAQs from the server." onRetry={() => refetch()} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No FAQs match your search" />
        ) : (
          <div className="space-y-3">
            {filtered.map((item) => {
              const open = openId === item.id;
              return (
                <div key={item.id} className="rounded-2xl border border-[#DDE3EE] bg-white p-5">
                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : item.id)}
                    className="flex w-full items-center justify-between text-left font-semibold text-[#0F172A]"
                  >
                    <span>{item.question}</span>
                    <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <p className="mt-3 text-sm leading-relaxed text-[#64748B]">{item.answer}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
