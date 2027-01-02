import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JourneyCharacteristicRows, JourneyIllustrativeStays } from "@/components/editorial-sections";
import { ButtonLink } from "@/components/button";
import { Gallery } from "@/components/gallery";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { StructuredData } from "@/components/structured-data";
import { getJourneyBySlug, getJourneySlugs } from "@/lib/data";
import { journeyMetadataLabel } from "@/lib/journey-labels";
import { absoluteSiteUrl, socialMetadata } from "@/lib/seo";

export const revalidate = 3600;

interface JourneyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getJourneySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: JourneyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const journey = await getJourneyBySlug(slug);
  if (!journey) return {};
  return {
    title: journey.title,
    description: journey.summary,
    ...socialMetadata({
      title: `${journey.title} — Aurel Voyages`,
      description: journey.summary,
      path: `/journeys/${journey.slug}`,
      image: journey.image,
      imageAlt: journey.imageAlt,
    }),
    robots: { index: true, follow: true },
  };
}

/**
 * Journey detail (M2): cinematic hero with canonical title/metadata,
 * editorial overview, accessible gallery where approved imagery supports
 * it, and the ordered day-by-day itinerary — all server-rendered from
 * PostgreSQL. The concierge section links to the real M4 form; no inquiry is
 * submitted from this page.
 */
export default async function JourneyDetailPage({ params }: JourneyPageProps) {
  const { slug } = await params;
  const journey = await getJourneyBySlug(slug);
  if (!journey) notFound();

  const destination = journey.destination;
  const metadataLabel = journeyMetadataLabel(journey);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Trip",
        name: journey.title,
        description: journey.summary,
        url: absoluteSiteUrl(`/journeys/${journey.slug}`),
        image: absoluteSiteUrl(journey.image),
        destination: {
          "@type": "Place",
          name: `${destination.name}, ${destination.country}`,
          url: absoluteSiteUrl(`/destinations/${destination.slug}`),
        },
        itinerary: {
          "@type": "ItemList",
          itemListElement: journey.itinerary.map((day) => ({
            "@type": "ListItem",
            position: day.dayNumber,
            name: `Day ${day.dayNumber}: ${day.title}`,
            description: day.description,
          })),
        },
      },
    ],
  };

  return (
    <main>
      <StructuredData data={structuredData} />
      <PageHero image={journey.image} imageAlt={journey.imageAlt} activeHref="/destinations">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Destinations", href: "/destinations" },
            { label: destination.name, href: `/destinations/${destination.slug}` },
            { label: journey.title },
          ]}
        />
        <p className="eyebrow mt-10 text-champagne">
          {journey.style} ·{" "}
          <Link
            href={`/destinations/${destination.slug}`}
            className="text-ivory underline decoration-champagne underline-offset-4 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {destination.name}, {destination.country}
          </Link>
        </p>
        <h1 className="font-editorial mt-5 max-w-[820px] text-[48px] leading-[1.04] tracking-[-0.015em] md:text-[80px]">
          {journey.title}
        </h1>
        <p className="mt-6 text-[13px] font-medium uppercase tracking-[0.18em] text-champagne">
          {metadataLabel}
        </p>
        <p className="mt-5 max-w-[52ch] text-[16px] leading-relaxed text-ivory/85">
          {journey.summary}
        </p>
      </PageHero>

      <section aria-labelledby="journey-overview-heading" className="bg-ivory py-16 md:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:grid-cols-12 md:gap-12 md:px-8 lg:px-16">
          <div className="md:col-span-7">
            <p className="eyebrow text-gold-text">Overview</p>
            <h2
              id="journey-overview-heading"
              className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
            >
              The journey, <em className="font-normal italic">in brief.</em>
            </h2>
            <span className="hairline-gold my-7 block h-px w-12" aria-hidden="true" />
            <p className="max-w-[62ch] text-[16px] leading-relaxed text-charcoal/85">
              {journey.overview}
            </p>
            <p className="mt-8">
              <ButtonLink
                href={`/destinations/${destination.slug}`}
                variant="text"
                arrow
                className="text-charcoal"
              >
                More about {destination.name}
              </ButtonLink>
            </p>
          </div>

          <aside
            aria-labelledby="journey-facts-heading"
            className="h-fit rounded-[12px] border border-charcoal/10 bg-sand p-6 md:col-span-4 md:col-start-9 md:p-7"
          >
            <h2 id="journey-facts-heading" className="eyebrow text-gold-text">
              Journey facts
            </h2>
            <dl className="mt-5 space-y-4 text-[14px] leading-relaxed">
              <div>
                <dt className="text-[12px] uppercase tracking-[0.16em] text-muted">Duration</dt>
                <dd className="mt-1 font-medium text-charcoal">
                  {journey.durationDays} days · {journey.nights} nights
                </dd>
              </div>
              <div>
                <dt className="text-[12px] uppercase tracking-[0.16em] text-muted">Style</dt>
                <dd className="mt-1 font-medium text-charcoal">{journey.style}</dd>
              </div>
              <JourneyCharacteristicRows journey={journey} />
              <div>
                <dt className="text-[12px] uppercase tracking-[0.16em] text-muted">Destination</dt>
                <dd className="mt-1 font-medium text-charcoal">
                  <Link
                    href={`/destinations/${destination.slug}`}
                    className="underline decoration-gold-text underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
                  >
                    {destination.name}, {destination.country}
                  </Link>
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </section>

      <section aria-labelledby="journey-gallery-heading" className="bg-ivory pb-16 md:pb-24">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <h2
            id="journey-gallery-heading"
            className="font-editorial text-[32px] leading-[1.08] text-charcoal md:text-[40px]"
          >
            In <em className="font-normal italic">images.</em>
          </h2>
          <div className="mt-8 max-w-[820px]">
            <Reveal>
              <Gallery images={journey.galleryImages} title={journey.title} />
            </Reveal>
          </div>
        </div>
      </section>

      <JourneyIllustrativeStays journey={journey} />

      <section aria-labelledby="itinerary-heading" className="bg-sand py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">Day by day</p>
          <h2
            id="itinerary-heading"
            className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
          >
            {journey.durationDays} days, <em className="font-normal italic">in order.</em>
          </h2>

          <ol className="mt-12 max-w-[860px]">
            {journey.itinerary.map((day, index) => (
              <li
                key={day.dayNumber}
                className={`grid gap-3 py-8 md:grid-cols-[140px_1fr] md:gap-8 ${
                  index > 0 ? "border-t border-charcoal/12" : ""
                }`}
              >
                <p className="eyebrow pt-1 text-gold-text">Day {day.dayNumber}</p>
                <div>
                  <h3 className="font-editorial text-[26px] leading-[1.15] text-charcoal md:text-[30px]">
                    {day.title}
                  </h3>
                  <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-charcoal/80">
                    {day.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="concierge-preview"
        tabIndex={-1}
        aria-labelledby="journey-concierge-heading"
        className="on-dark bg-midnight py-16 text-ivory focus-visible:outline-2 focus-visible:outline-offset-4 md:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-champagne">Concierge</p>
          <h2
            id="journey-concierge-heading"
            className="font-editorial mt-4 max-w-[620px] text-[36px] leading-[1.08] md:text-[46px]"
          >
            A journey shaped <em className="font-normal italic">around you.</em>
          </h2>
          <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-ivory/75">
            Share a demo inquiry for {journey.title} to be saved for review. This does not send
            an email, confirm availability or a booking, or promise a concierge response.
          </p>
          <div className="mt-8">
            <ButtonLink href="/concierge" variant="champagne" arrow>
              Request this journey
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
