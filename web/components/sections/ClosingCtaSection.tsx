import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';

export function ClosingCtaSection() {
  return (
    <section className="relative overflow-hidden bg-[#040F24] py-20 text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            'radial-gradient(circle at 80% 50%, rgba(225, 29, 72, 0.25), transparent 45%), radial-gradient(circle at 20% 50%, rgba(29, 78, 216, 0.3), transparent 45%)',
        }}
      />
      <div className="shell relative text-center max-w-3xl mx-auto space-y-6">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Ready to launch your next tournament or player auction?
        </h2>
        <p className="text-base text-[#CBD5E1] sm:text-lg">
          Talk to our team on WhatsApp or book a 20-minute walkthrough tailored to your sport.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <GalaxyButton href="/demo" variant="gradient" size="lg">
            Schedule a 20-min demo
          </GalaxyButton>
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <MessageCircle className="h-4 w-4" />
            Chat on WhatsApp
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          <Link href="/download" className="app-badge-btn">
            <div>
              <span className="app-badge-sub">Get it on</span>
              <span className="app-badge-title">Google Play</span>
            </div>
          </Link>
          <Link href="/download" className="app-badge-btn">
            <div>
              <span className="app-badge-sub">Download on the</span>
              <span className="app-badge-title">App Store</span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
