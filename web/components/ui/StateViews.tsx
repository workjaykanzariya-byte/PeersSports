'use client';

import { AlertCircle, RefreshCw, Inbox } from 'lucide-react';
import { GalaxyButton } from '@/components/galaxy-button';

export function LoadingCards({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="h-44 animate-pulse rounded-2xl border border-[#DDE3EE] bg-white p-6"
        />
      ))}
    </div>
  );
}

export function ErrorRetry({
  message = 'Could not load data from the server.',
  onRetry,
}: {
  message?: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center space-y-3">
      <AlertCircle className="mx-auto h-7 w-7 text-[#E11D48]" />
      <p className="text-sm font-medium text-[#0F172A]">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center gap-2 rounded-full border border-[#DDE3EE] bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] hover:border-[#1D4ED8]"
      >
        <RefreshCw className="h-3.5 w-3.5" /> Retry
      </button>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#DDE3EE] bg-white p-10 text-center space-y-3">
      <Inbox className="mx-auto h-8 w-8 text-[#64748B]" />
      <h3 className="text-base font-semibold text-[#0F172A]">{title}</h3>
      {description && <p className="text-sm text-[#64748B]">{description}</p>}
      {ctaLabel && ctaHref && (
        <div className="pt-2">
          <GalaxyButton href={ctaHref} variant="gradient" size="sm">
            {ctaLabel}
          </GalaxyButton>
        </div>
      )}
    </div>
  );
}
