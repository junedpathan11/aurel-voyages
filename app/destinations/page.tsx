import type { Metadata } from "next";
import Link from "next/link";
import { DestinationCard } from "@/components/destination-card";
import { DiscoveryFilters } from "@/components/discovery-filters";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { StructuredData } from "@/components/structured-data";
import { getDestinations, getDiscoveryCatalog } from "@/lib/data";
import {
  buildDiscoveryHref,
  filterDestinations,
  hasActiveFilters,
  normalizeDiscoveryQuery,
} from "@/lib/discovery";
import { countWord } from "@/lib/format";
import { absoluteSiteUrl, socialMetadata } from "@/lib/seo";

/**
 * Destination discovery is server-rendered from the server-only Prisma catalog
 * on each request (searchParams makes this a dynamic render; revalidate below
 * applies to the static asset/ISR boundary only). URL search parameters are
 * the single source of truth; `DiscoveryFilters` only pushes new URLs.
 * Journey counts displayed on cards come from database relations (_count) and
 * never change with filtering.
 */
export const revalidate = 3600;

interface DestinationsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ searchParams }: DestinationsPageProps): Promise<Metadata> {
  const [destinations, rawParams] = await Promise.all([getDestinations(), searchParams]);
  const totalJourneys = destinations.reduce(
    (sum, destination) => sum + destination.journeyCount,
    0,
  );
  const names = destinations.map((destination) => destination.name).join(", ");
  const description = `${countWord(destinations.length)} destinations — ${names} — with ${countWord(totalJourneys).toLowerCase()} considered Aurel Voyages journeys between them.`;
  const filtered = ["q", "region", "style"].some((key) => rawParams[key] !== undefined);
  return {
    title: "Destinations",
    description,
    ...socialMetadata({
      title: "Destinations — Aurel Voyages",
      description,
      path: "/destinations",
    }),
    // Filter combinations remain usable, but only the unfiltered collection is
    // indexed; every filtered URL canonically points to the bare collection.
    robots: filtered ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function DestinationsPage({ searchParams }: DestinationsPageProps) {
  const [catalog, rawParams] = await Promise.all([getDiscoveryCatalog(), searchParams]);
  const query = normalizeDiscoveryQuery(rawParams, catalog.regions, catalog.styles);
  const visible = filterDestinations(
    catalog.destinations,
    query,
    catalog.stylesByDestination,
  );
  const active = hasActiveFilters(query);
  const filtered = ["q", "region", "style"].some((key) => rawParams[key] !== undefined);
  const canonicalIndices = new Map(
    catalog.destinations.map((destination, index) => [destination.id, index + 1]),
  );
  const totalJourneys = catalog.destinations.reduce(
    (sum, destination) => sum + destination.journeyCount,
    0,
  );
  const resultsLabel = active
    ? `${visible.length} of ${catalog.destinations.length} ${visible.length === 1 ? "destination" : "destinations"}`
    : `${countWord(catalog.destinations.length)} destinations`;
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Aurel Voyages destinations",
    itemListElement: catalog.destinations.map((destination, index) => ({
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
  };

  return (
    <>
      {filtered ? null : <StructuredData data={structuredData} />}
      <SiteHeader variant="default" activeHref="/destinations" />
      <main>
        <section aria-labelledby="destinations-heading" className="bg-ivory pb-24 pt-14 md:pb-32 md:pt-20">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
              <div className="md:col-span-8">
                <p className="eyebrow text-gold-text">Destinations</p>
                <h1
                  id="destinations-heading"
                  className="font-editorial mt-5 text-[46px] leading-[1.02] tracking-[-0.015em] text-charcoal md:text-[76px]"
                >
                  Where to,
                  <br />
                  <em className="font-normal italic">slowly?</em>
                </h1>
                <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />
              </div>
              <p className="max-w-[38ch] text-[15px] leading-relaxed text-muted md:col-span-4 md:pb-2">
                {countWord(catalog.destinations.length)} destinations, {countWord(totalJourneys).toLowerCase()}{" "}
                considered journeys. Each is composed around
                quiet access, exceptional stays and the freedom to linger.
              </p>
            </div>

            <DiscoveryFilters query={query} regions={catalog.regions} styles={catalog.styles} />

            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal/10 pt-6 md:mt-16">
              <p
                data-results-count
                role="status"
                aria-live="polite"
                className="text-[13px] font-medium uppercase tracking-[0.16em] text-muted"
              >
                {resultsLabel}
              </p>
              {active && visible.length > 0 ? (
                <Link
                  href={buildDiscoveryHref({ q: "", regions: [], styles: [] })}
                  data-clear-filters
                  className="min-h-[44px] inline-flex items-center rounded-[4px] text-[14px] font-medium text-gold-text underline decoration-champagne underline-offset-[6px] hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text"
                >
                  Clear filters
                </Link>
              ) : null}
            </div>

            {visible.length > 0 ? (
              <ul
                data-discovery-results
                className="mt-10 grid grid-cols-1 gap-x-6 gap-y-12 md:mt-14 md:grid-cols-2 md:gap-y-16"
              >
                {visible.map((destination, index) => (
                  <li key={destination.id}>
                    <Reveal delay={(index % 2) * 0.08}>
                      <DestinationCard
                        destination={destination}
                        index={canonicalIndices.get(destination.id) ?? index + 1}
                        aspectClassName="aspect-[4/5] md:aspect-[5/4]"
                        headingLevel={2}
                        href={`/destinations/${destination.slug}`}
                        priority={index < 2}
                      />
                    </Reveal>
                  </li>
                ))}
              </ul>
            ) : (
              <div
                data-discovery-empty
                className="mt-10 rounded-[12px] border border-charcoal/15 bg-sand/60 p-8 md:mt-14 md:p-12"
              >
                <p className="eyebrow text-gold-text">No destinations found</p>
                <h2 className="font-editorial mt-4 text-[32px] leading-[1.1] text-charcoal md:text-[40px]">
                  Nothing matches <em className="font-normal italic">just yet.</em>
                </h2>
                <p className="mt-4 max-w-[54ch] text-[14px] leading-relaxed text-muted">
                  Try a different destination or country, or widen your Region and Style
                  choices. Our collection is small by design, and every journey is composed
                  to order.
                </p>
                <Link
                  href={buildDiscoveryHref({ q: "", regions: [], styles: [] })}
                  data-clear-filters
                  className="mt-7 inline-flex min-h-[52px] items-center justify-center rounded-[4px] bg-charcoal px-7 text-[15px] font-medium text-ivory hover:bg-midnight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-text md:min-h-[48px]"
                >
                  Clear filters
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
