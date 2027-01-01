import { FeaturedJourney } from "@/components/featured-journey";
import { Hero } from "@/components/hero";
import { JourneyCollection } from "@/components/journey-collection";
import { PreviewSections } from "@/components/preview-sections";
import { getDestinations, getFeaturedJourney } from "@/lib/data";

/**
 * Homepage (M2): cinematic hero retained from M1; destination collection and
 * featured journey are server-rendered from PostgreSQL via `lib/data.ts`.
 * The planner is a functional M3 route; the concierge preview remains an
 * honest homepage section until M4.
 */
export const revalidate = 3600;

export default async function HomePage() {
  const [destinations, featuredJourney] = await Promise.all([
    getDestinations(),
    getFeaturedJourney(),
  ]);

  return (
    <main>
      <Hero />
      <JourneyCollection destinations={destinations} />
      <FeaturedJourney journey={featuredJourney} />
      <PreviewSections />
    </main>
  );
}
