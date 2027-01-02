import type { DestinationDetail, JourneyDetail } from "@/lib/data";

/**
 * Database-backed editorial sections for destination and journey detail
 * pages (M4.5A). Every item is rendered from the record passed in; there is
 * no fallback content. Sections with no items are not rendered.
 */

const illustrativeNotice =
  "Illustrative experiences describe what a journey can include. They are not offers, bookings or partner services.";

export function DestinationEditorialSections({ destination }: { destination: DestinationDetail }) {
  const { travelSeasons, highlights, signatureExperiences, name } = destination;
  return (
    <>
      {travelSeasons.length > 0 ? (
        <section aria-labelledby="best-time-heading" className="bg-ivory py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <p className="eyebrow text-gold-text">Plan</p>
            <h2
              id="best-time-heading"
              className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
            >
              Best time to <em className="font-normal italic">visit.</em>
            </h2>
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {travelSeasons.map((season) => (
                <li
                  key={season.label}
                  className="rounded-[12px] border border-charcoal/10 bg-white/60 p-6 md:p-7"
                >
                  <p className="eyebrow text-gold-text">{season.label}</p>
                  <p className="font-editorial mt-3 text-[24px] leading-tight text-charcoal">
                    {season.months}
                  </p>
                  <p className="mt-4 text-[14px] leading-relaxed text-charcoal/80">{season.note}</p>
                </li>
              ))}
            </ul>
            <p className="mt-8 max-w-[70ch] text-[13px] leading-relaxed text-muted">
              Seasonal guidance for planning, not a forecast. Timing changes from year to year, so
              check current conditions before you travel to {name}.
            </p>
          </div>
        </section>
      ) : null}

      {highlights.length > 0 ? (
        <section aria-labelledby="highlights-heading" className="bg-sand py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <p className="eyebrow text-gold-text">Highlights</p>
            <h2
              id="highlights-heading"
              className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
            >
              Worth <em className="font-normal italic">seeing.</em>
            </h2>
            <ul className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {highlights.map((highlight) => (
                <li key={highlight.title} className="border-t border-charcoal/15 pt-6">
                  <h3 className="font-editorial text-[26px] leading-[1.15] text-charcoal">
                    {highlight.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-charcoal/80">
                    {highlight.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {signatureExperiences.length > 0 ? (
        <section aria-labelledby="experiences-heading" className="bg-ivory py-16 md:py-24">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <p className="eyebrow text-gold-text">Illustrative</p>
            <h2
              id="experiences-heading"
              className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
            >
              Signature <em className="font-normal italic">experiences.</em>
            </h2>
            <p className="mt-5 max-w-[66ch] text-[14px] leading-relaxed text-muted">
              {illustrativeNotice}
            </p>
            <ul className="mt-12 grid gap-6 md:grid-cols-3">
              {signatureExperiences.map((experience) => (
                <li key={experience.title} className="rounded-[12px] bg-sand p-6 md:p-7">
                  <h3 className="font-editorial text-[22px] leading-snug text-charcoal">
                    {experience.title}
                  </h3>
                  <p className="mt-3 text-[14px] leading-relaxed text-charcoal/80">
                    {experience.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}

/** Journey characteristics, shown as extra rows in the facts panel. */
export function JourneyCharacteristicRows({ journey }: { journey: JourneyDetail }) {
  return journey.characteristics.map((item) => (
    <div key={item.label}>
      <dt className="text-[12px] uppercase tracking-[0.16em] text-muted">{item.label}</dt>
      <dd className="mt-1 font-medium text-charcoal">{item.value}</dd>
    </div>
  ));
}

export function JourneyIllustrativeStays({ journey }: { journey: JourneyDetail }) {
  if (journey.illustrativeStays.length === 0) return null;
  return (
    <section aria-labelledby="journey-stays-heading" className="bg-sand py-16 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
        <p className="eyebrow text-gold-text">Illustrative</p>
        <h2
          id="journey-stays-heading"
          className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
        >
          Stays and <em className="font-normal italic">activities.</em>
        </h2>
        <p className="mt-5 max-w-[66ch] text-[14px] leading-relaxed text-muted">
          {illustrativeNotice} No hotel, operator or partner is named, and no availability or
          price is implied.
        </p>
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {journey.illustrativeStays.map((item) => (
            <li key={`${item.type}-${item.location}`} className="rounded-[12px] bg-ivory p-6 md:p-7">
              <p className="eyebrow text-gold-text">{item.kind === "stay" ? "Stay" : "Activity"}</p>
              <h3 className="font-editorial mt-3 text-[24px] leading-snug text-charcoal">
                {item.type}
              </h3>
              <p className="mt-2 text-[13px] uppercase tracking-[0.14em] text-muted">
                {item.location}
              </p>
              <p className="mt-4 text-[14px] leading-relaxed text-charcoal/80">{item.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
