'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Search } from 'lucide-react';
import { api } from '@/lib/api/client';

interface FaqItem {
  id: number;
  category: string;
  question: string;
  answer: string;
}

export default function HelpPage() {
  const [q, setQ] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const { data } = useQuery({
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
    <div className="bg-[#F8FAFC] min-h-screen py-14">
      <div className="shell max-w-3xl space-y-6">
        <span className="brand-pill">Help Centre</span>
        <h1 className="text-3xl font-semibold text-[#0F172A]">Frequently Asked Questions</h1>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#64748B]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search help articles..."
            className="h-12 w-full rounded-xl border border-[#8190A7] bg-white pl-10 pr-4 text-sm"
          />
        </div>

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
      </div>
    </div>
  );
}
