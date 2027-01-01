import type { Metadata } from "next";
import { FeaturedJourney } from "@/components/featured-journey";
import { Hero } from "@/components/hero";
import { JourneyCollection } from "@/components/journey-collection";
import { PreviewSections } from "@/components/preview-sections";
import { StructuredData } from "@/components/structured-data";
import { getDestinations, getFeaturedJourney } from "@/lib/data";
import { absoluteSiteUrl, socialMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Aurel Voyages — The Art of Going Further" },
  description:
    "Aurel Voyages is a private journey studio composing bespoke travel through Kyoto, Rajasthan, the Amalfi Coast and Cape Town.",
  ...socialMetadata({
    title: "Aurel Voyages — The Art of Going Further",
    description:
      "Aurel Voyages is a private journey studio composing bespoke travel through Kyoto, Rajasthan, the Amalfi Coast and Cape Town.",
    path: "/",
  }),
};

/**
 * Homepage (M2): cinematic hero retained from M1; destination collection and
 * featured journey are server-rendered from PostgreSQL via `lib/data.ts`.
 * The planner is a functional M3 route; the preserved concierge preview
 * links to the real M4 inquiry form.
 */
export const revalidate = 3600;

export default async function HomePage() {
  const [destinations, featuredJourney] = await Promise.all([
    getDestinations(),
    getFeaturedJourney(),
  ]);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: "Aurel Voyages",
        url: absoluteSiteUrl("/"),
        description:
          "Illustrative private-journey portfolio content for Kyoto, Rajasthan, the Amalfi Coast and Cape Town.",
      },
      {
        "@type": "ItemList",
        name: "Aurel Voyages destination collection",
        itemListElement: destinations.map((destination, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Place",
            name: `${destination.name}, ${destination.country}`,
            description: destination.tagline,
            url: absoluteSiteUrl(`/destinations/${destination.slug}`),
            image: absoluteSiteUrl(destination.image),
          },
        })),
      },
    ],
  };

  return (
    <main>
      <StructuredData data={structuredData} />
      <Hero />
      <JourneyCollection destinations={destinations} />
      <FeaturedJourney journey={featuredJourney} />
      <PreviewSections />
    </main>
  );
}
