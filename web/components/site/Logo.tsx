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
      className={cn('inline-flex items-center select-none', className)}
      aria-label={SITE.name}
    >
      <Image
        src={dark ? '/images/logo.png' : '/images/logo.jpg'}
        alt={SITE.name}
        width={260}
        height={76}
        className={cn('h-12 sm:h-14 w-auto object-contain', !dark && 'mix-blend-multiply')}
        priority
      />
    </Link>
  );
}
