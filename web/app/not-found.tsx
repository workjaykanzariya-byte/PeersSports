import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';

export default function NotFound() {
  return (
    <div className="bg-[#050B17] text-white min-h-[70vh] flex items-center justify-center py-20">
      <div className="shell max-w-lg text-center space-y-5">
        <span className="inline-block text-xs font-bold uppercase tracking-[0.14em] bg-gradient-to-r from-[#38BDF8] via-[#818CF8] to-[#FB7185] bg-clip-text text-transparent">
          404 · Page Not Found
        </span>
        <h1 className="text-4xl font-semibold">Out of bounds</h1>
        <p className="text-sm text-[#CBD5E1]">
          The page you are looking for does not exist on {SITE.name}.
        </p>
        <div className="pt-2">
          <GalaxyButton href="/" variant="gradient" size="default">
            Back to Home
          </GalaxyButton>
        </div>
      </div>
    </div>
  );
}
