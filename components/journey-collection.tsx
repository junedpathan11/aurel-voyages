import { ButtonLink } from "@/components/button";
import { DestinationCard } from "@/components/destination-card";
import { Reveal } from "@/components/reveal";
import type { DestinationSummary } from "@/lib/data";
import { countWord } from "@/lib/format";

const asymmetricClasses = [
  "md:col-span-5",
  "md:col-span-6 md:col-start-7 md:mt-24",
  "md:col-span-6",
  "md:col-span-5 md:col-start-8 md:mt-20",
] as const;

// Portrait frames on mobile keep each subject above the text panel; the
// landscape frames are restored from md upwards.
const aspectClasses = [
  "aspect-[4/5]",
  "aspect-[4/5] md:aspect-[5/4]",
  "aspect-[4/5] md:aspect-[5/4]",
  "aspect-[4/5]",
] as const;

const revealDelays = [0, 0.08, 0, 0.08] as const;

export function JourneyCollection({
  destinations,
}: {
  destinations: readonly DestinationSummary[];
}) {
  // Both numbers are derived from the database-backed destination summaries
  // (which carry relation-derived journey counts), never hardcoded.
  const totalJourneys = destinations.reduce((sum, destination) => sum + destination.journeyCount, 0);
  return (
    <section
      id="destinations"
      tabIndex={-1}
      aria-labelledby="collection-heading"
      className="bg-ivory py-20 focus-visible:outline-2 focus-visible:outline-offset-4 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
          <div className="md:col-span-7">
            <p className="eyebrow text-gold-text">Curated destinations</p>
            <h2
              id="collection-heading"
              className="font-editorial mt-5 text-[42px] leading-[1.08] tracking-[-0.015em] text-charcoal md:text-[68px]"
            >
              The journey
              <br />
              <em className="font-normal italic">collection.</em>
            </h2>
            <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />
          </div>
          <p className="max-w-[36ch] text-[15px] leading-relaxed text-muted md:col-span-4 md:col-start-9 md:pb-2">
            {countWord(destinations.length)} destinations, {countWord(totalJourneys).toLowerCase()}{" "}
            considered journeys. Each is composed around quiet access, exceptional stays and the
            freedom to linger.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-y-10 md:mt-20 md:grid-cols-12 md:gap-x-6 md:gap-y-20">
          {destinations.map((destination, index) => (
            <Reveal
              key={destination.id}
              delay={revealDelays[index] ?? 0}
              className={asymmetricClasses[index] ?? "md:col-span-6"}
            >
              <DestinationCard
                destination={destination}
                index={index + 1}
                aspectClassName={aspectClasses[index] ?? "aspect-[4/5]"}
                href={`/destinations/${destination.slug}`}
              />
            </Reveal>
          ))}
        </div>

        <div className="mt-12">
          <ButtonLink href="/destinations" variant="text" arrow className="text-charcoal">
            Explore all destinations
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
