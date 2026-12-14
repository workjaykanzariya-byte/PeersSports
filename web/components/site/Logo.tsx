'use client';

import Image from 'next/image';
import Link from 'next/link';
import { SITE } from '@/lib/data/site';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  dark?: boolean;
  href?: string;
}

export function Logo({ className, dark = false, href = '/' }: LogoProps) {
  if (dark) {
    return (
      <Link
        href={href}
        className={cn('inline-flex items-center select-none', className)}
        aria-label={SITE.name}
      >
        <Image
          src="/images/logo.png"
          alt={SITE.name}
          width={168}
          height={42}
          className="h-9 w-auto object-contain"
          priority
        />
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn('inline-flex items-center gap-2.5 select-none group', className)}
      aria-label={SITE.name}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#1D4ED8] to-[#E11D48] text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2">
          <polygon points="12 2 21 7 21 17 12 22 3 17 3 7" />
          <path d="M9 15l3-6 3 3 2-4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="text-xl font-semibold tracking-tight brand-gradient-text">
        {SITE.name}
      </span>
    </Link>
  );
}
