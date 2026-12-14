'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';

const NAV_ITEMS = [
  { label: 'Tournaments', href: '/tournaments' },
  { label: 'How it works', href: '/#features' },
  { label: 'Features', href: '/features' },
  { label: 'Auctions', href: '/auctions' },
  { label: 'Join Crew', href: '/marketplace' },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#0F172A]">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition-colors hover:text-[#1D4ED8]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DDE3EE] px-4 py-2 text-sm font-medium text-[#0F172A] transition hover:border-[#1D4ED8] hover:text-[#1D4ED8]"
          >
            <MessageCircle className="h-4 w-4 text-[#1D4ED8]" />
            Talk to us
          </a>
          <Link
            href="/sign-in"
            className="px-3 py-2 text-sm font-medium text-[#0F172A] hover:text-[#1D4ED8]"
          >
            Sign in
          </Link>
          <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
            Create tournament
          </GalaxyButton>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDE3EE] text-[#0F172A]"
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 py-5 space-y-4">
          <nav className="flex flex-col gap-3 text-base font-medium text-[#0F172A]">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="py-1 hover:text-[#1D4ED8]"
              >
                {item.label}
              </Link>
            ))}
            <Link href="/dashboard" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">
              Organizer Dashboard
            </Link>
            <Link href="/sign-in" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">
              Sign in
            </Link>
          </nav>
          <div className="flex flex-col gap-3 pt-2 border-t border-[#E2E8F0]">
            <GalaxyButton href="/publish/tournament" variant="gradient" size="sm" className="w-full">
              Create tournament
            </GalaxyButton>
            <a
              href={SITE.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DDE3EE] px-4 py-2.5 text-sm font-medium text-[#0F172A]"
            >
              <MessageCircle className="h-4 w-4 text-[#1D4ED8]" />
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
