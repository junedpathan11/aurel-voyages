import Image from "next/image";
import Link from "next/link";
import type { JourneySummary } from "@/lib/data";
import { journeyMetadataLabel } from "@/lib/journey-labels";

interface JourneyCardProps {
  journey: JourneySummary;
  destinationName: string;
  headingLevel?: 2 | 3;
}

/**
 * Editorial journey card linking to the journey detail page. The whole card
 * is one stretched link (single keyboard stop) labelled with the journey
 * title; metadata always uses the canonical featured string when present.
 */
export function JourneyCard({ journey, destinationName, headingLevel = 3 }: JourneyCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article
      data-journey-card={journey.id}
      className="group relative flex h-full flex-col rounded-[12px] border border-charcoal/10 bg-ivory"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-t-[12px] bg-deep-teal">
        <Image
          src={journey.image}
          alt={journey.imageAlt}
          fill
          sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 50vw, 33vw"
          className="destination-photo object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col p-6 md:p-7">
        <p className="eyebrow text-gold-text">{destinationName}</p>
        <Heading className="font-editorial mt-3 text-[26px] leading-[1.15] text-charcoal md:text-[30px]">
          {journey.title}
        </Heading>
        <p className="mt-3 text-[12px] font-medium uppercase tracking-[0.16em] text-charcoal/70">
          {journeyMetadataLabel(journey)}
        </p>
        <p className="mt-4 text-[14px] leading-relaxed text-muted">{journey.summary}</p>
        <p className="mt-5 inline-flex items-center gap-2 pt-1 text-[14px] font-medium text-gold-text">
          View journey
          <svg
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            aria-hidden="true"
          >
            <path d="M2.5 10 H17" />
            <path d="M11.5 4.5 L17 10 L11.5 15.5" />
          </svg>
        </p>
      </div>
      <Link
        href={`/journeys/${journey.slug}`}
        aria-label={`View journey: ${journey.title}`}
        className="absolute inset-0 rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text"
      />
    </article>
  );
}
