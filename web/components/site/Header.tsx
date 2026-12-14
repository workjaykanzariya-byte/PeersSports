'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Menu, MessageCircle, User, X } from 'lucide-react';
import { Logo } from '@/components/site/Logo';
import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';
import { api, getAuthToken, setAuthToken } from '@/lib/api/client';

const NAV_ITEMS = [
  { label: 'Tournaments', href: '/tournaments' },
  { label: 'How it works', href: '/#features' },
  { label: 'Features', href: '/features' },
  { label: 'Auctions', href: '/auctions' },
  { label: 'Join Crew', href: '/marketplace' },
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasToken, setHasToken] = useState(false);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    setHasToken(Boolean(getAuthToken()));
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      if (pathname === '/') {
        setPastHero(window.scrollY > 560);
      } else {
        setPastHero(false);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const hasDarkHero = pathname === '/' || pathname === '/sign-in';
  const isTransparent = hasDarkHero && !pastHero && !open;

  const { data: meData } = useQuery({
    queryKey: ['auth-me', hasToken],
    enabled: hasToken,
    retry: false,
    queryFn: () => api.get<{ user: { id: number; name: string; handle?: string; athlete_id?: string } }>('/auth/me'),
  });

  const user = meData?.user;
  const signInHref = pathname && pathname !== '/sign-in' ? `/sign-in?redirect=${encodeURIComponent(pathname)}` : '/sign-in';

  async function handleSignOut() {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    setAuthToken(null);
    setHasToken(false);
    setMenuOpen(false);
    setOpen(false);
    router.push('/');
  }

  return (
    <header
      className={`${
        hasDarkHero ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
      } z-50 w-full transition-colors duration-300 ${
        isTransparent
          ? 'border-b border-transparent bg-transparent backdrop-blur-sm'
          : 'border-b border-transparent bg-transparent backdrop-blur-md'
      }`}
    >
      <div className="shell flex h-18 items-center justify-between gap-4">
        <Logo dark={isTransparent} />

        <nav
          className={`hidden lg:flex items-center gap-6 text-sm font-medium ${
            isTransparent ? 'text-white/90' : 'text-[#0F172A]'
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap transition-colors ${
                isTransparent ? 'hover:text-white' : 'hover:text-[#1D4ED8]'
              }`}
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
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition ${
              isTransparent
                ? 'border-white/25 bg-white/10 text-white backdrop-blur-sm hover:border-white/50 hover:bg-white/15'
                : 'border-[#DDE3EE] text-[#0F172A] hover:border-[#1D4ED8] hover:text-[#1D4ED8]'
            }`}
          >
            <MessageCircle className="h-4 w-4" />
            Talk to us
          </a>

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition ${
                  isTransparent
                    ? 'border-white/25 bg-white/10 text-white backdrop-blur-sm hover:border-white/50 hover:bg-white/15'
                    : 'border-[#DDE3EE] bg-white text-[#0F172A] hover:border-[#1D4ED8]'
                }`}
              >
                <User className="h-4 w-4" />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#DDE3EE] bg-white p-2 shadow-lg text-sm"
                >
                  {user.athlete_id && (
                    <div className="px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] border-b border-[#E2E8F0] mb-1">
                      {user.athlete_id}
                    </div>
                  )}
                  <Link href="/publish" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 hover:bg-[#F8FAFC]">
                    My tournaments
                  </Link>
                  <Link href="/communities" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 hover:bg-[#F8FAFC]">
                    My communities
                  </Link>
                  <Link href="/profile" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 hover:bg-[#F8FAFC]">
                    My profile
                  </Link>
                  <Link href="/auctions" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 hover:bg-[#F8FAFC]">
                    Auctions
                  </Link>
                  <Link href="/demo" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2 hover:bg-[#F8FAFC]">
                    Book a demo
                  </Link>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="mt-1 w-full text-left rounded-xl px-3 py-2 text-[#E11D48] hover:bg-rose-50"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href={signInHref}
              className={`px-3 py-2 text-sm font-medium transition-colors ${
                isTransparent ? 'text-white/90 hover:text-white' : 'text-[#0F172A] hover:text-[#1D4ED8]'
              }`}
            >
              Sign in
            </Link>
          )}

          <GalaxyButton href="/publish/tournament" variant="gradient" size="sm">
            Create tournament
          </GalaxyButton>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
            isTransparent
              ? 'border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/15'
              : 'border-[#8190A7] bg-white text-[#0F172A]'
          }`}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="lg:hidden border-t border-[#E2E8F0] bg-white px-5 py-5 space-y-4">
          <nav className="flex flex-col gap-3 text-base font-medium text-[#0F172A]">
            {NAV_ITEMS.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/publish" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">My tournaments</Link>
                <Link href="/communities" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">My communities</Link>
                <Link href="/profile" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">My profile</Link>
                <Link href="/demo" onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">Book a demo</Link>
                <button type="button" onClick={handleSignOut} className="py-1 text-left text-[#E11D48]">Sign out</button>
              </>
            ) : (
              <Link href={signInHref} onClick={() => setOpen(false)} className="py-1 hover:text-[#1D4ED8]">Sign in</Link>
            )}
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
              <MessageCircle className="h-4 w-4" />
              Talk to us on WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
