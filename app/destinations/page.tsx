import type { Metadata } from "next";
import { DestinationCard } from "@/components/destination-card";
import { Reveal } from "@/components/reveal";
import { SiteHeader } from "@/components/site-header";
import { getDestinations } from "@/lib/data";
import { countWord } from "@/lib/format";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const destinations = await getDestinations();
  const totalJourneys = destinations.reduce(
    (sum, destination) => sum + destination.journeyCount,
    0,
  );
  const names = destinations.map((destination) => destination.name).join(", ");
  return {
    title: "Destinations",
    description: `${countWord(destinations.length)} destinations — ${names} — with ${countWord(totalJourneys).toLowerCase()} considered Aurel Voyages journeys between them.`,
  };
}

/**
 * Destination listing (M2): premium editorial heading and a two-column
 * desktop grid of database-backed destination cards. Search and Region/
 * Style filters are M3 scope and are intentionally not rendered here.
 */
export default async function DestinationsPage() {
  const destinations = await getDestinations();
  const totalJourneys = destinations.reduce((sum, destination) => sum + destination.journeyCount, 0);

  return (
    <>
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
                {countWord(destinations.length)} destinations, {countWord(totalJourneys).toLowerCase()}{" "}
                considered journeys. Each is composed around
                quiet access, exceptional stays and the freedom to linger.
              </p>
            </div>

            <ul className="mt-14 grid grid-cols-1 gap-x-6 gap-y-12 md:mt-20 md:grid-cols-2 md:gap-y-16">
              {destinations.map((destination, index) => (
                <li key={destination.id}>
                  <Reveal delay={(index % 2) * 0.08}>
                    <DestinationCard
                      destination={destination}
                      index={index + 1}
                      aspectClassName="aspect-[5/4]"
                      headingLevel={2}
                      href={`/destinations/${destination.slug}`}
                      priority={index < 2}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>

            <p className="mt-14 max-w-[62ch] text-[12px] leading-relaxed text-muted">
              Destination search and Region and Style filters arrive with the M3 discovery
              milestone; every destination above is available now.
            </p>
          </div>
        </section>
      </main>
    </>
  );
}
