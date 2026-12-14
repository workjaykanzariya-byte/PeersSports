'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { SITE } from '@/lib/data/site';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  dark?: boolean;
  href?: string;
}

export function Logo({ className, dark = false, href = '/' }: LogoProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={href}
      className={cn('inline-flex items-center gap-2.5 select-none group', className)}
      aria-label={SITE.name}
    >
      {!imgError && (
        <Image
          src="/images/logo.png"
          alt={SITE.name}
          width={36}
          height={36}
          className="h-9 w-9 rounded-xl object-contain shrink-0"
          onError={() => setImgError(true)}
          priority
        />
      )}
      <span
        className={cn(
          'text-xl font-semibold tracking-tight',
          dark ? 'text-white' : 'brand-gradient-text'
        )}
      >
        {SITE.name}
      </span>
    </Link>
  );
}
