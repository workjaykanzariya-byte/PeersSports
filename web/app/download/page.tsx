import { SITE } from '@/lib/data/site';

export default function DownloadPage() {
  return (
    <div className="bg-[#050B17] text-white min-h-[75vh] py-20">
      <div className="shell max-w-3xl text-center space-y-6">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#FB7185] bg-clip-text text-transparent">
          Mobile App
        </span>
        <h1 className="text-4xl font-semibold sm:text-5xl">Get the {SITE.name} App</h1>
        <p className="text-base text-[#CBD5E1]">
          Score matches live, bid in real-time player auctions, download certificates, and manage
          tournaments on iOS and Android.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <a href={SITE.stores.googlePlay} className="app-badge-btn">
            <div>
              <span className="app-badge-sub">Get it on</span>
              <span className="app-badge-title">Google Play</span>
            </div>
          </a>
          <a href={SITE.stores.appStore} className="app-badge-btn">
            <div>
              <span className="app-badge-sub">Download on the</span>
              <span className="app-badge-title">App Store</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
