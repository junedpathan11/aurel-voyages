import Image from "next/image";
import Link from "next/link";
import type { DestinationSummary } from "@/lib/data";

interface DestinationCardProps {
  destination: DestinationSummary;
  index: number;
  className?: string;
  aspectClassName?: string;
  /** Functional route to the destination detail page. */
  href: string;
  /** Card title heading level, matched to the surrounding page outline. */
  headingLevel?: 2 | 3;
  priority?: boolean;
}

export function DestinationCard({
  destination,
  index,
  className = "",
  aspectClassName = "aspect-[4/5]",
  href,
  headingLevel = 3,
  priority = false,
}: DestinationCardProps) {
  const count = destination.journeyCount;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  const content = (
    <div className={`relative overflow-hidden rounded-[12px] bg-midnight ${aspectClassName}`}>
      <Image
        src={destination.image}
        alt={destination.imageAlt}
        fill
        priority={priority}
        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 50vw, 42vw"
        className="destination-photo object-cover"
      />
      {/* M4.5A: the copy sits on a dedicated solid text panel below the
          photograph instead of a gradient laid over it, so most of the image
          stays visible and the text contrast does not depend on the photo. */}
      <div className="absolute inset-x-0 bottom-0 bg-midnight/95 p-6 text-ivory md:p-8">
        <p className="eyebrow text-champagne">
          {String(index).padStart(2, "0")} · {destination.region}
        </p>
        <Heading className="font-editorial mt-3 text-[34px] leading-[1.08] md:text-[42px]">
          {destination.name}, {destination.country}
        </Heading>
        <p className="mt-3 text-[12px] uppercase tracking-[0.18em] text-ivory/80">
          {count} {count === 1 ? "journey" : "journeys"}
        </p>
      </div>
    </div>
  );

  return (
    <article data-destination-card={destination.id} className={`destination-card group relative ${className}`}>
      {/* No aria-label: the accessible name comes from the visible card
          content itself (WCAG 2.5.3 Label in Name). */}
      <Link
        href={href}
        className="block h-full rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text"
      >
        {content}
      </Link>
    </article>
  );
}
