'use client';

import { use, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { getEcho } from '@/lib/echo/client';
import { SITE } from '@/lib/data/site';
import type { Auction } from '@/lib/api/types';

export default function AuctionOverlayPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['auction-overlay', slug],
    queryFn: () => api.get<{ data: Auction }>(`/auctions/${slug}`),
    retry: false,
  });

  const auction = data?.data;

  useEffect(() => {
    if (!auction?.id) return;
    const echo = getEcho();
    if (!echo) return;
    const ch = echo.channel(`auction.${auction.id}`);
    ch.listen('.auction.updated', () => refetch());
    return () => echo.leaveChannel(`auction.${auction.id}`);
  }, [auction?.id, refetch]);

  if (isLoading) return <div className="min-h-screen bg-transparent" />;
  if (isError || !auction) {
    return (
      <div className="min-h-screen bg-transparent p-8 flex items-end justify-center">
        <div className="rounded-2xl border border-white/20 bg-[#050B17]/95 px-5 py-4 text-sm text-white">
          Auction overlay not found.
        </div>
      </div>
    );
  }
  const leading = auction.teams?.find((t) => t.id === auction.leading_team_id);

  return (
    <div className="min-h-screen bg-transparent p-8 flex items-end justify-center">
      <div className="w-full max-w-3xl rounded-2xl border border-white/20 bg-[#050B17]/95 p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#38BDF8]">
          <span>{SITE.name} · {auction.title}</span>
          <span>{auction.status}</span>
        </div>
        {auction.current_player ? (
          <div className="mt-4 flex items-center justify-between gap-6">
            <div>
              <div className="text-xs text-[#FB7185] font-semibold uppercase">
                {auction.current_player.category_set}
              </div>
              <div className="text-3xl font-semibold">{auction.current_player.name}</div>
              <div className="text-sm text-[#CBD5E1]">{auction.current_player.role}</div>
            </div>
            <div className="text-right">
              <div className="text-xs uppercase text-[#94A3B8]">Current Bid</div>
              <div className="text-4xl font-semibold text-[#38BDF8]">
                ₹{(auction.current_bid ?? auction.current_player.base_price).toLocaleString('en-IN')}
              </div>
              <div className="text-sm font-semibold text-white">
                {leading ? leading.name : 'Base Price'}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 text-sm text-[#CBD5E1]">Awaiting next player...</div>
        )}
      </div>
    </div>
  );
}
