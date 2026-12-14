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
      className={cn('relative inline-flex items-center select-none h-12 sm:h-14 aspect-[1200/320]', className)}
      aria-label={SITE.name}
    >
      <Image
        src="/images/logo.png"
        alt={SITE.name}
        fill
        sizes="260px"
        className={cn('object-contain object-left transition-opacity duration-300', dark ? 'opacity-100' : 'opacity-0')}
        priority
      />
      <Image
        src="/images/logo-light.png"
        alt={SITE.name}
        fill
        sizes="260px"
        className={cn('object-contain object-left transition-opacity duration-300', dark ? 'opacity-0' : 'opacity-100')}
        priority
      />
    </Link>
  );
}
