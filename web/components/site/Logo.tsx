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
  return (
    <Link
      href={href}
      className={cn(
        'inline-flex items-center select-none transition-colors',
        !dark && 'rounded-xl bg-[#060e1e]/85 px-2.5 py-1 shadow-sm',
        className
      )}
      aria-label={SITE.name}
    >
      <Image
        src="/images/logo.png"
        alt={SITE.name}
        width={260}
        height={76}
        className="h-12 sm:h-14 w-auto object-contain"
        priority
      />
    </Link>
  );
}
