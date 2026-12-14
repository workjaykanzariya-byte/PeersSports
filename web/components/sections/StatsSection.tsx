'use client';

import { useEffect, useRef, useState } from 'react';

const STATS = [
  { label: 'Tournaments Created', target: 420, suffix: '+' },
  { label: 'Matches Scored Live', target: 18500, suffix: '+' },
  { label: 'Play Sessions Hosted', target: 6400, suffix: '+' },
];

function AnimatedNumber({ target, suffix }: { target: number; suffix: string }) {
  const [value, setValue] = useState(0);
  const ref = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 900;
          const start = performance.now();
          const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            setValue(Math.round(target * progress));
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div
      ref={ref}
      className="text-4xl font-semibold tracking-tight sm:text-5xl bg-gradient-to-r from-[#1D4ED8] via-[#6366F1] to-[#E11D48] bg-clip-text text-transparent"
    >
      {value.toLocaleString('en-IN')}
      {suffix}
    </div>
  );
}

export function StatsSection() {
  return (
    <section className="section bg-white">
      <div className="shell">
        <div className="grid grid-cols-1 gap-8 rounded-2xl border border-[#DDE3EE] bg-[#F8FAFC] p-8 sm:grid-cols-3 sm:p-12 text-center">
          {STATS.map((s) => (
            <div key={s.label} className="space-y-2">
              <AnimatedNumber target={s.target} suffix={s.suffix} />
              <div className="text-sm font-medium text-[#64748B]">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
