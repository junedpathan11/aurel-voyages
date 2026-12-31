import Image from "next/image";
import { ButtonLink } from "@/components/button";
import { Reveal } from "@/components/reveal";
import { getFeaturedJourney } from "@/lib/content";

export function FeaturedJourney() {
  const featured = getFeaturedJourney();

  return (
    <>
      <section
        id="featured-journey"
        aria-labelledby="featured-heading"
        className="on-dark bg-midnight text-ivory"
      >
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-20 md:grid-cols-12 md:gap-12 md:px-8 md:py-28 lg:px-16">
          <Reveal className="md:col-span-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-deep-teal">
              <Image
                src="/images/amalfi-sunset.jpg"
                alt="Positano glowing in low sunset light on the Amalfi Coast"
                fill
                sizes="(max-width: 767px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="md:col-span-5 md:col-start-8">
            <p className="eyebrow text-champagne">Featured journey</p>
            <h2
              id="featured-heading"
              className="font-editorial mt-5 text-[40px] leading-[1.04] md:text-[58px]"
            >
              {featured.title}
            </h2>
            <p className="mt-5 text-[13px] uppercase tracking-[0.16em] text-champagne">
              {featured.featuredMetadata}
            </p>
            <span className="hairline-gold my-7 block h-px w-12" aria-hidden="true" />
            <p className="max-w-[42ch] text-[15px] leading-relaxed text-ivory/80">
              {featured.summary} A private villa above the sea, unhurried mornings and evenings
              shaped around you.
            </p>
            <ButtonLink
              href="#design-foundation"
              variant="secondary"
              arrow
              className="mt-9 w-full text-ivory md:w-auto"
            >
              View journey detailing
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <section
        id="concierge-preview"
        aria-labelledby="concierge-preview-heading"
        className="bg-sand py-16 md:py-24"
      >
        <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between md:px-8 lg:px-16">
          <div>
            <p className="eyebrow text-gold-text">Private concierge</p>
            <h2
              id="concierge-preview-heading"
              className="font-editorial mt-4 text-[34px] leading-[1.1] text-charcoal md:text-[50px]"
            >
              A journey shaped <em className="font-normal italic">around you.</em>
            </h2>
          </div>
          <ButtonLink href="#design-foundation" variant="text" className="font-editorial text-[21px] italic text-charcoal decoration-gold-text self-start md:self-end">
            Speak with a concierge
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
