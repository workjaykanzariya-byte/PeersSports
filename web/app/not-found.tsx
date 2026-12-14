import { GalaxyButton } from '@/components/galaxy-button';
import { SITE } from '@/lib/data/site';

export default function NotFound() {
  return (
    <div className="bg-[#050B17] text-white min-h-[70vh] flex items-center justify-center py-20">
      <div className="shell max-w-lg text-center space-y-5">
        <span className="inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#FB7185]">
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
