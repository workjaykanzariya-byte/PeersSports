import type { Metadata } from 'next';
import '@/styles/globals.css';
import '@/styles/sections.css';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { SITE } from '@/lib/data/site';

export const metadata: Metadata = {
  title: {
    default: `${SITE.name} — Multi-Sport Tournament & Player Auction Platform`,
    template: `%s | ${SITE.name}`,
  },
  description:
    'Run tournaments, live scoring, smart draws, court overlays, crew bookings, and real-time player auctions on Peers Sports.',
  openGraph: {
    title: `${SITE.name} — Multi-Sport Tournament & Player Auction Platform`,
    description:
      'Run tournaments, live scoring, smart draws, court overlays, crew bookings, and real-time player auctions on Peers Sports.',
    siteName: SITE.name,
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-design="d1" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-[#0F172A]">
        <svg
          width="0"
          height="0"
          className="absolute pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="brandIconGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
          </defs>
        </svg>
        <QueryProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </QueryProvider>
      </body>
    </html>
  );
}
