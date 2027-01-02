import type { Metadata } from "next";
import { FeaturedJourney } from "@/components/featured-journey";
import { Hero } from "@/components/hero";
import { JourneyCollection } from "@/components/journey-collection";
import { HowItWorks } from "@/components/how-it-works";
import { ConciergeBand, PlannerPreview } from "@/components/preview-sections";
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
 * Homepage: cinematic hero, destination collection, How It Works, featured
 * journey, a visual planner preview and a concierge call to action. Destination
 * and journey content is server-rendered from PostgreSQL via `lib/data.ts`.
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
      <HowItWorks />
      <FeaturedJourney journey={featuredJourney} />
      <PlannerPreview destinations={destinations} />
      <ConciergeBand />
    </main>
  );
}
