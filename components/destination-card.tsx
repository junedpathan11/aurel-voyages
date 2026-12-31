import Image from "next/image";
import type { Destination } from "@/lib/content";
import { getJourneyCount } from "@/lib/content";

interface DestinationCardProps {
  destination: Destination;
  index: number;
  className?: string;
  aspectClassName?: string;
  /** Optional future route. M1 collection cards intentionally omit it. */
  href?: string;
}

export function DestinationCard({
  destination,
  index,
  className = "",
  aspectClassName = "aspect-[4/5]",
  href,
}: DestinationCardProps) {
  const count = getJourneyCount(destination.id);

  const content = (
    <div className={`relative overflow-hidden rounded-[12px] bg-midnight ${aspectClassName}`}>
      <Image
        src={destination.image}
        alt={destination.imageAlt}
        fill
        sizes="(max-width: 767px) calc(100vw - 40px), (max-width: 1023px) 50vw, 42vw"
        className="destination-photo object-cover"
      />
      <div
        className="destination-scrim absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/85 to-transparent"
        aria-hidden="true"
      />
      <div className="absolute inset-x-0 bottom-0 p-6 text-ivory md:p-8">
        <p className="eyebrow text-champagne">
          {String(index).padStart(2, "0")} · {destination.region}
        </p>
        <h3 className="font-editorial mt-3 text-[34px] leading-[1.08] md:text-[42px]">
          {destination.name}, {destination.country}
        </h3>
        <p className="mt-3 text-[12px] uppercase tracking-[0.18em] text-ivory/80">
          {count} {count === 1 ? "journey" : "journeys"} · M1 preview
        </p>
      </div>
    </div>
  );

  return (
    <article data-destination-card={destination.id} className={`destination-card group relative ${className}`}>
      {href ? (
        <a
          href={href}
          className="block h-full rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text"
        >
          {content}
        </a>
      ) : (
        <div className="block h-full">{content}</div>
      )}
    </article>
  );
}
