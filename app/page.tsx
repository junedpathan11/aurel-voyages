import { DesignSpecimens } from "@/components/design-specimens";
import { FeaturedJourney } from "@/components/featured-journey";
import { Hero } from "@/components/hero";
import { JourneyCollection } from "@/components/journey-collection";
import type { NavLink } from "@/components/site-header";

/**
 * M1 design and content foundation preview.
 * Static visual reference for independent design review: no data layer, discovery
 * filters, planner state or concierge endpoint are implemented at this milestone.
 * M2–M5 will replace the in-page anchor navigation with canonical routes.
 */
const previewNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "#destinations" },
  { label: "Planner", href: "#planner-preview" },
  { label: "Concierge", href: "#concierge-preview" },
] as const;

export default function HomePage() {
  return (
    <main>
      <Hero navLinks={previewNavLinks} />
      <JourneyCollection />
      <FeaturedJourney />
      <DesignSpecimens />
    </main>
  );
}
