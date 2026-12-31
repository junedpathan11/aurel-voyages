import { FeaturedJourney } from "@/components/featured-journey";
import { Hero } from "@/components/hero";
import { JourneyCollection } from "@/components/journey-collection";
import { PreviewSections } from "@/components/preview-sections";
import type { NavLink } from "@/components/site-header";

/**
 * M1 static design and content preview. Only in-page sections exist here;
 * canonical customer routes and interactive flows belong to M2–M5.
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
      <PreviewSections />
    </main>
  );
}
