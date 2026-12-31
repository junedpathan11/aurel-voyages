import Image from "next/image";
import type { Destination } from "@/lib/content";
import { getJourneyCount } from "@/lib/content";

interface DestinationCardProps {
  destination: Destination;
  index: number;
  className?: string;
  aspectClassName?: string;
  href?: string;
}

export function DestinationCard({
  destination,
  index,
  className = "",
  aspectClassName = "aspect-[4/5]",
  href = "#destinations",
}: DestinationCardProps) {
  const count = getJourneyCount(destination.id);

  return (
    <article className={`destination-card group relative ${className}`}>
      <a
        href={href}
        className="block h-full rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text"
      >
        <div className={`relative overflow-hidden rounded-[12px] bg-midnight ${aspectClassName}`}>
          <Image
            src={destination.image}
            alt={destination.imageAlt}
            fill
            sizes="(max-width: 767px) 100vw, 50vw"
            className="destination-photo object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute inset-x-0 bottom-0 p-6 text-ivory md:p-8">
            <p className="eyebrow text-champagne">
              {String(index).padStart(2, "0")} · {destination.region}
            </p>
            <h3 className="font-editorial mt-3 text-[34px] leading-[1.02] md:text-[42px]">
              {destination.name}, {destination.country}
            </h3>
            <p className="mt-3 text-[12px] uppercase tracking-[0.18em] text-ivory/80">
              {count} {count === 1 ? "journey" : "journeys"}
            </p>
          </div>
        </div>
        <span className="sr-only">
          {destination.name}, {destination.country} — {count}{" "}
          {count === 1 ? "journey" : "journeys"}. {destination.tagline}
        </span>
      </a>
    </article>
  );
}
