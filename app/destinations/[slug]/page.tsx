import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { DestinationEditorialSections } from "@/components/editorial-sections";
import { ButtonLink } from "@/components/button";
import { JourneyCard } from "@/components/journey-card";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/reveal";
import { StructuredData } from "@/components/structured-data";
import { getDestinationBySlug, getDestinationSlugs } from "@/lib/data";
import { absoluteSiteUrl, socialMetadata } from "@/lib/seo";

export const revalidate = 3600;

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getDestinationSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) return {};
  return {
    title: destination.name,
    description: destination.tagline,
    ...socialMetadata({
      title: `${destination.name}, ${destination.country} — Aurel Voyages`,
      description: destination.tagline,
      path: `/destinations/${destination.slug}`,
      image: destination.image,
      imageAlt: destination.imageAlt,
    }),
    robots: { index: true, follow: true },
  };
}

/**
 * Destination detail (M2): cinematic hero, editorial overview and the
 * destination's journey cards, all server-rendered from PostgreSQL.
 * Unknown slugs return a proper 404 via `notFound()`.
 */
export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);
  if (!destination) notFound();

  const secondaryImage = destination.secondaryImage;
  const secondaryImageAlt = destination.secondaryImageAlt ?? destination.imageAlt;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Place",
        name: `${destination.name}, ${destination.country}`,
        description: destination.description,
        url: absoluteSiteUrl(`/destinations/${destination.slug}`),
        image: absoluteSiteUrl(destination.image),
      },
      {
        "@type": "ItemList",
        name: `Journeys in ${destination.name}`,
        itemListElement: destination.journeys.map((journey, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: journey.title,
            description: journey.summary,
            url: absoluteSiteUrl(`/journeys/${journey.slug}`),
            image: absoluteSiteUrl(journey.image),
          },
        })),
      },
    ],
  };

  return (
    <main>
      <StructuredData data={structuredData} />
      <PageHero image={destination.image} imageAlt={destination.imageAlt} activeHref="/destinations">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Destinations", href: "/destinations" },
            { label: destination.name },
          ]}
        />
        <p className="eyebrow mt-10 text-champagne">
          {destination.region} · {destination.country}
        </p>
        <h1 className="font-editorial mt-5 max-w-[720px] text-[52px] leading-[1.02] tracking-[-0.015em] md:text-[88px]">
          {destination.name}
        </h1>
        <p className="font-editorial mt-6 max-w-[34ch] text-[22px] italic leading-snug text-ivory/90 md:text-[26px]">
          {destination.tagline}
        </p>
        <p className="mt-6 text-[13px] uppercase tracking-[0.16em] text-ivory/80">
          {destination.journeyCount} {destination.journeyCount === 1 ? "journey" : "journeys"}
        </p>
      </PageHero>

      <section aria-labelledby="overview-heading" className="bg-ivory py-16 md:py-24">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-5 md:grid-cols-12 md:gap-12 md:px-8 lg:px-16">
          <div className="md:col-span-6">
            <p className="eyebrow text-gold-text">Overview</p>
            <h2
              id="overview-heading"
              className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
            >
              {destination.name}, <em className="font-normal italic">considered.</em>
            </h2>
            <span className="hairline-gold my-7 block h-px w-12" aria-hidden="true" />
            <p className="max-w-[58ch] text-[16px] leading-relaxed text-charcoal/85">
              {destination.description}
            </p>
            <p className="mt-6 max-w-[58ch] text-[14px] leading-relaxed text-muted">
              {destination.name} is presented as illustrative demo content: no availability,
              pricing or booking is offered.
            </p>
          </div>
          {secondaryImage ? (
            <Reveal className="md:col-span-5 md:col-start-8">
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[12px] bg-deep-teal">
                  <Image
                    src={secondaryImage}
                    alt={secondaryImageAlt}
                    fill
                    sizes="(max-width: 767px) calc(100vw - 40px), 42vw"
                    className="object-cover"
                  />
                </div>
                <figcaption className="mt-3 text-[12px] italic leading-relaxed text-muted">
                  {secondaryImageAlt}
                </figcaption>
              </figure>
            </Reveal>
          ) : null}
        </div>
      </section>

      <DestinationEditorialSections destination={destination} />

      <section aria-labelledby="journeys-heading" className="bg-sand py-16 md:py-24">
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-gold-text">Journeys</p>
              <h2
                id="journeys-heading"
                className="font-editorial mt-4 text-[36px] leading-[1.08] text-charcoal md:text-[46px]"
              >
                Journeys in {destination.name}
              </h2>
            </div>
            <p className="text-[13px] uppercase tracking-[0.16em] text-muted">
              {destination.journeys.length}{" "}
              {destination.journeys.length === 1 ? "journey" : "journeys"} ·{" "}
              {destination.country}
            </p>
          </div>

          <ul className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {destination.journeys.map((journey) => (
              <li key={journey.id}>
                <JourneyCard journey={journey} destinationName={destination.name} headingLevel={3} />
              </li>
            ))}
          </ul>

          <div className="mt-12">
            <ButtonLink href="/destinations" variant="text" arrow className="text-charcoal">
              All destinations
            </ButtonLink>
          </div>
        </div>
      </section>
    </main>
  );
}
