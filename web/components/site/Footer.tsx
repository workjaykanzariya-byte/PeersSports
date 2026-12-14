import Link from 'next/link';
import { Logo } from '@/components/site/Logo';
import { SITE } from '@/lib/data/site';

export function Footer() {
  return (
    <footer className="border-t border-[#1E293B] bg-[#050B17] text-white">
      <div className="shell py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo dark />
            <p className="text-sm leading-relaxed text-[#CBD5E1]">
              Multi-sport tournament management, live scoring, crew bookings, and real-time player
              auctions for clubs, academies, schools, and communities.
            </p>
            <div className="flex flex-wrap gap-3 text-xs text-[#94A3B8]">
              <a href={SITE.social.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Facebook
              </a>
              <span>·</span>
              <a href={SITE.social.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                YouTube
              </a>
              <span>·</span>
              <a href={SITE.social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                LinkedIn
              </a>
              <span>·</span>
              <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                Instagram
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Product</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li><Link href="/publish/tournament" className="hover:text-white">Create tournament</Link></li>
              <li><Link href="/tournaments" className="hover:text-white">Browse tournaments</Link></li>
              <li><Link href="/auctions" className="hover:text-white">Player auctions</Link></li>
              <li><Link href="/features" className="hover:text-white">Features</Link></li>
              <li><Link href="/marketplace/join" className="hover:text-white">Join {SITE.name} Crew</Link></li>
              <li><Link href="/certificates" className="hover:text-white">Verify Certificate</Link></li>
              <li><Link href="/demo" className="hover:text-white">Book a demo</Link></li>
              <li><Link href="/help" className="hover:text-white">Help centre</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Company</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBD5E1]">
              <li><Link href="/about" className="hover:text-white">About {SITE.name}</Link></li>
              <li><Link href="/publish" className="hover:text-white">Organisations</Link></li>
              <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
              <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-white">Terms of Service</Link></li>
              <li>
                <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  WhatsApp Support
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">Get the app</h3>
            <p className="mt-4 text-sm text-[#CBD5E1]">
              Score matches live, manage auctions, and track brackets on the go.
            </p>
            <div className="mt-4 flex flex-col gap-3">
              <Link href="/download" className="app-badge-btn w-fit">
                <div>
                  <span className="app-badge-sub">Get it on</span>
                  <span className="app-badge-title">Google Play</span>
                </div>
              </Link>
              <Link href="/download" className="app-badge-btn w-fit">
                <div>
                  <span className="app-badge-sub">Download on the</span>
                  <span className="app-badge-title">App Store</span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>© 2026 {SITE.name}. All rights reserved.</p>
          <p>{SITE.email} · {SITE.domain}</p>
        </div>
      </div>
    </footer>
  );
}
