'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';

const SPORTS_14 = [
  { slug: 'cricket', label: 'Cricket' },
  { slug: 'badminton', label: 'Badminton' },
  { slug: 'football', label: 'Football' },
  { slug: 'tennis', label: 'Tennis' },
  { slug: 'pickleball', label: 'Pickleball' },
  { slug: 'table-tennis', label: 'Table Tennis' },
  { slug: 'squash', label: 'Squash' },
  { slug: 'kabaddi', label: 'Kabaddi' },
  { slug: 'padel', label: 'Padel' },
  { slug: 'carrom', label: 'Carrom' },
  { slug: 'volleyball', label: 'Volleyball' },
  { slug: 'basketball', label: 'Basketball' },
  { slug: 'chess', label: 'Chess' },
  { slug: 'race-sports', label: 'Race Sports' },
];

export function HomeHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopVideoRef = useRef<HTMLVideoElement | null>(null);
  const mobileVideoRef = useRef<HTMLVideoElement | null>(null);

  const [posterOnly, setPosterOnly] = useState(false);
  const [ended, setEnded] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const saveData =
      typeof navigator !== 'undefined' &&
      Boolean((navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData);

    if (reduced || saveData) {
      setPosterOnly(true);
      return;
    }

    const activeVideo =
      typeof window !== 'undefined' && window.innerWidth >= 1024
        ? desktopVideoRef.current
        : mobileVideoRef.current;

    if (activeVideo) {
      const p = activeVideo.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setPosterOnly(true);
        });
      }
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || posterOnly) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
        const vid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current;
        if (!vid || ended) return;
        if (entry.isIntersecting) {
          vid.play().catch(() => setPosterOnly(true));
        } else {
          vid.pause();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [posterOnly, ended]);

  function handleReplay() {
    setEnded(false);
    setPosterOnly(false);
    const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 1024;
    const vid = isDesktop ? desktopVideoRef.current : mobileVideoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.play().catch(() => setPosterOnly(true));
    }
  }

  return (
    <div className="bg-[#060e1e] text-white">
      <section
        ref={sectionRef}
        className="relative w-full overflow-hidden bg-[#060e1e] lg:h-[clamp(640px,calc(100svh-72px),900px)]"
      >
        {/* DESKTOP (1024px+) */}
        <div className="hidden lg:block relative h-full w-full">
          {posterOnly ? (
            <img
              src="/hero/hero-poster.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
            />
          ) : (
            <video
              ref={desktopVideoRef}
              muted
              autoPlay
              playsInline
              preload="auto"
              poster="/hero/hero-poster.jpg"
              aria-hidden="true"
              onEnded={() => setEnded(true)}
              className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
            >
              <source src="/hero/hero.mp4" type="video/mp4" />
            </video>
          )}

          {/* Scrim overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(6,14,30,.18) 0%, transparent 25%, transparent 52%, rgba(6,14,30,.82) 72%, #060e1e 100%)',
            }}
          />

          {/* Top bar: chip left + Replay right */}
          <div className="shell relative z-10 flex items-center justify-between pt-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#060e1e]/60 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-[#E11D48]" />
              Tournaments · Auctions · Live scores
            </span>

            {ended && !posterOnly && (
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#060e1e]/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay
              </button>
            )}
          </div>

          {/* Bottom content below PEERS */}
          <div className="absolute inset-x-0 bottom-0 z-10 pb-8">
            <div className="shell space-y-4">
              <h1 className="ps-hero-h1 max-w-4xl font-extrabold tracking-tight leading-[1.06] text-[clamp(34px,3.2vw,60px)] xl:text-[clamp(40px,3.4vw,64px)]">
                Bring your people.{' '}
                <span className="bg-gradient-to-r from-[#5cc8ff] to-[#ff6b8f] bg-clip-text text-transparent">
                  Run the whole tournament.
                </span>
              </h1>

              <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                <p className="max-w-xl text-sm leading-relaxed text-[#CBD5E1] xl:text-base">
                  Publish your event, take entries, make the draw, schedule matches and share
                  results, all in one place.
                </p>

                <div className="flex shrink-0 items-center gap-3">
                  <Link
                    href="/publish/tournament"
                    className="inline-flex h-12 items-center justify-center rounded-full px-6 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060e1e]"
                    style={{
                      background: 'linear-gradient(135deg, #1557e0 0%, #e01d55 100%)',
                    }}
                  >
                    Create a tournament
                  </Link>
                  <Link
                    href="/tournaments"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-white/30 bg-white/5 px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060e1e]"
                  >
                    Browse tournaments
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABLET & MOBILE (< 1024px) */}
        <div className="lg:hidden">
          <div className="relative aspect-[13/10] w-full overflow-hidden bg-[#060e1e]">
            {posterOnly ? (
              <img
                src="/hero/hero-poster.jpg"
                alt=""
                aria-hidden="true"
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <video
                ref={mobileVideoRef}
                muted
                autoPlay
                playsInline
                preload="auto"
                poster="/hero/hero-poster.jpg"
                aria-hidden="true"
                onEnded={() => setEnded(true)}
                className="h-full w-full object-cover object-center"
              >
                <source src="/hero/hero.mp4" type="video/mp4" />
              </video>
            )}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,14,30,.18) 0%, transparent 45%, #060e1e 100%)',
              }}
            />

            <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-[#060e1e]/65 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E11D48]" />
                Tournaments · Auctions · Live scores
              </span>

              {ended && !posterOnly && (
                <button
                  type="button"
                  onClick={handleReplay}
                  className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#060e1e]/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Replay
                </button>
              )}
            </div>
          </div>

          <div className="shell pb-6 pt-2 space-y-4">
            <h1 className="ps-hero-h1 font-extrabold tracking-tight leading-[1.08] text-[clamp(30px,7.5vw,44px)]">
              Bring your people.{' '}
              <span className="bg-gradient-to-r from-[#5cc8ff] to-[#ff6b8f] bg-clip-text text-transparent">
                Run the whole tournament.
              </span>
            </h1>

            <p className="text-sm leading-relaxed text-[#CBD5E1]">
              Publish your event, take entries, make the draw, schedule matches and share results,
              all in one place.
            </p>

            <div className="flex flex-col gap-3 pt-1">
              <Link
                href="/publish/tournament"
                className="inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-semibold text-white shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff]"
                style={{
                  background: 'linear-gradient(135deg, #1557e0 0%, #e01d55 100%)',
                }}
              >
                Create a tournament
              </Link>
              <Link
                href="/tournaments"
                className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/30 bg-white/5 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff]"
              >
                Browse tournaments
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Single dark strip below hero with all 14 sports */}
      <div className="border-t border-white/10 bg-[#060e1e]">
        <div className="shell py-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {SPORTS_14.map((s) => (
              <Link
                key={s.slug}
                href={`/tournaments?sport=${s.slug}`}
                className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-[#CBD5E1] transition hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5cc8ff]"
              >
                {s.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
