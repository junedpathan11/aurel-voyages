import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { JourneyCard } from "@/components/journey-card";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { StructuredData } from "@/components/structured-data";
import { getJourneys } from "@/lib/data";
import { countWord } from "@/lib/format";
import { absoluteSiteUrl, socialMetadata } from "@/lib/seo";

export const revalidate = 3600;

const description =
  "Every Aurel Voyages journey in one collection: private itineraries through Kyoto, Rajasthan, the Amalfi Coast and Cape Town, each composed for a different pace.";

export const metadata: Metadata = {
  title: "Journeys",
  description,
  ...socialMetadata({
    title: "Journeys — Aurel Voyages",
    description,
    path: "/journeys",
  }),
  robots: { index: true, follow: true },
};

/**
 * Journey collection (M4.5A). Server-rendered from PostgreSQL through
 * `getJourneys()`; cards, counts and metadata are derived from the journey
 * relation. There are deliberately no filters here: discovery facets are out of
 * scope for this milestone.
 */
export default async function JourneysPage() {
  const journeys = await getJourneys();
  const destinationCount = new Set(journeys.map((journey) => journey.destinationSlug)).size;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Aurel Voyages journeys",
    itemListElement: journeys.map((journey, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Trip",
        name: journey.title,
        description: journey.summary,
        url: absoluteSiteUrl(`/journeys/${journey.slug}`),
        image: absoluteSiteUrl(journey.image),
      },
    })),
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <SiteHeader variant="default" activeHref="/journeys" />
      <main>
        <section aria-labelledby="journeys-heading" className="bg-ivory pb-16 pt-14 md:pb-24 md:pt-20">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
              <div className="md:col-span-8">
                <p className="eyebrow text-gold-text">Journeys</p>
                <h1
                  id="journeys-heading"
                  className="font-editorial mt-5 text-[46px] leading-[1.02] tracking-[-0.015em] text-charcoal md:text-[76px]"
                >
                  Every journey,
                  <br />
                  <em className="font-normal italic">composed to order.</em>
                </h1>
                <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />
              </div>
              <p className="max-w-[40ch] text-[15px] leading-relaxed text-muted md:col-span-4 md:pb-2">
                {countWord(journeys.length)} journeys across {countWord(destinationCount).toLowerCase()}{" "}
                destinations. Each one sets its own pace, and each can be explored in detail before
                you speak with a concierge.
              </p>
            </div>

            <ul
              data-journey-collection
              className="mt-12 grid grid-cols-1 gap-8 md:mt-16 md:grid-cols-2 md:gap-x-6 md:gap-y-10 lg:grid-cols-3"
            >
              {journeys.map((journey, index) => (
                <li key={journey.id}>
                  <Reveal delay={(index % 3) * 0.05}>
                    <JourneyCard
                      journey={journey}
                      destinationName={`${journey.destinationName}, ${journey.destinationCountry}`}
                      headingLevel={2}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="journeys-next-heading" className="bg-sand py-16 md:py-20">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:grid-cols-12 md:items-center md:gap-6 md:px-8 lg:px-16">
            <div className="md:col-span-7">
              <p className="eyebrow text-gold-text">Next steps</p>
              <h2
                id="journeys-next-heading"
                className="font-editorial mt-4 text-[34px] leading-[1.1] text-charcoal md:text-[44px]"
              >
                Start with a place, <em className="font-normal italic">or with a pace.</em>
              </h2>
              <p className="mt-4 max-w-[58ch] text-[15px] leading-relaxed text-muted">
                Explore a destination for its seasons and highlights, build a multi-stop itinerary
                in the planner, or send a demo inquiry to our concierge for review.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row md:col-span-5 md:flex-col md:items-stretch lg:flex-row">
              <ButtonLink href="/destinations" variant="secondary" className="text-charcoal" arrow>
                Explore destinations
              </ButtonLink>
              <ButtonLink href="/planner" variant="primary" arrow>
                Open the planner
              </ButtonLink>
              <ButtonLink href="/concierge" variant="text" className="text-charcoal">
                Speak with a concierge
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
