import Image from "next/image";
import { ButtonLink } from "@/components/button";
import { cumulativeDayRanges } from "@/lib/day-ranges";
import type { DestinationSummary } from "@/lib/data";

/** Illustrative stay lengths for the homepage preview only; not a saved itinerary. */
const previewStayDays = [2, 3, 4] as const;

/**
 * Visual planner preview (M4.5A). A static, illustrative timeline built from
 * the first database-backed destinations: it shows cumulative day ranges and
 * destination thumbnails, but it is not interactive and saves nothing. The
 * working planner lives at /planner.
 */
export function PlannerPreview({ destinations }: { destinations: readonly DestinationSummary[] }) {
  const stops = destinations.slice(0, previewStayDays.length).map((destination, index) => ({
    destination,
    duration: previewStayDays[index] ?? 1,
  }));
  const ranges = cumulativeDayRanges(stops.map((stop) => stop.duration));
  const totalDays = ranges.at(-1)?.endDay ?? 0;

  return (
    <section
      id="planner-preview"
      tabIndex={-1}
      aria-labelledby="planner-preview-heading"
      className="bg-ivory py-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text md:py-28"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 px-5 md:grid-cols-12 md:gap-10 md:px-8 lg:px-16">
        <div className="md:col-span-5 md:self-center">
          <p className="eyebrow text-gold-text">The planner</p>
          <h2
            id="planner-preview-heading"
            className="font-editorial mt-4 text-[38px] leading-[1.08] text-charcoal md:text-[50px]"
          >
            An itinerary, <em className="font-normal italic">considered.</em>
          </h2>
          <p className="mt-5 max-w-[46ch] text-[15px] leading-relaxed text-muted">
            Choose the places that call to you and shape each stay to your own pace. Your itinerary
            stays in this browser, so you can return to it at any time.
          </p>
          <div className="mt-8">
            <ButtonLink href="/planner" variant="primary" arrow>
              Plan your journey
            </ButtonLink>
          </div>
        </div>

        <figure
          data-planner-preview
          className="md:col-span-6 md:col-start-7 rounded-[12px] border border-charcoal/10 bg-sand/60 p-6 md:p-8"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-charcoal/10 pb-4">
            <p className="eyebrow text-gold-text">Illustrative example</p>
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted">
              {totalDays} days
            </p>
          </div>

          <ol aria-label="Example itinerary timeline" className="relative mt-6 space-y-6">
            {stops.map((stop, index) => {
              const range = ranges[index];
              return (
                <li key={stop.destination.id} className="relative flex items-center gap-5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[10px] bg-deep-teal md:h-24 md:w-24">
                    <Image
                      src={stop.destination.image}
                      alt=""
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-gold-text">
                      {range?.label}
                    </p>
                    <p className="font-editorial mt-1 text-[24px] leading-tight text-charcoal md:text-[26px]">
                      {stop.destination.name}
                    </p>
                    <p className="mt-1 text-[13px] text-muted">
                      {stop.duration} {stop.duration === 1 ? "day" : "days"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
          <figcaption className="mt-6 border-t border-charcoal/10 pt-4 text-[12px] leading-relaxed text-muted">
            A static example of the timeline layout. Stays and durations are illustrative, and no
            itinerary is saved by viewing it.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/**
 * Concierge closing band (M4.5A). Short copy with two calls to action. It
 * keeps the demo disclosure: submitting the form saves a demo inquiry for
 * review; it sends no email and confirms no booking.
 */
export function ConciergeBand() {
  return (
    <section
      id="concierge-preview"
      tabIndex={-1}
      aria-labelledby="concierge-preview-heading"
      className="on-dark bg-midnight py-20 text-ivory focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ivory md:py-28"
    >
      <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:grid-cols-12 md:items-end md:px-8 lg:px-16">
        <div className="md:col-span-7">
          <p className="eyebrow text-champagne">Concierge</p>
          <h2
            id="concierge-preview-heading"
            className="font-editorial mt-4 text-[38px] leading-[1.08] md:text-[50px]"
          >
            A journey shaped <em className="font-normal italic">around you.</em>
          </h2>
          <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-ivory/80">
            Tell us what you have in mind. This portfolio demo saves your inquiry for review; it does
            not send an email, confirm availability or a booking, or promise a reply.
          </p>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row md:col-span-5 md:justify-end">
          <ButtonLink href="/concierge" variant="champagne" arrow>
            Open concierge form
          </ButtonLink>
          <ButtonLink href="/journeys" variant="text" className="text-ivory">
            Browse journeys
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
