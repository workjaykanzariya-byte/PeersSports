import { HomeHero } from '@/components/sections/HomeHero';
import { HowItWorksSection } from '@/components/sections/HowItWorksSection';
import { OrganizersSection } from '@/components/sections/OrganizersSection';
import { CrewSection } from '@/components/sections/CrewSection';
import { StatsSection } from '@/components/sections/StatsSection';
import { ClosingCtaSection } from '@/components/sections/ClosingCtaSection';

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HowItWorksSection />
      <OrganizersSection />
      <CrewSection />
      <StatsSection />
      <ClosingCtaSection />
    </>
  );
}
