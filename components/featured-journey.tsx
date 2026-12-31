import Image from "next/image";
import { Reveal } from "@/components/reveal";
import { getFeaturedJourney } from "@/lib/content";

export function FeaturedJourney() {
  const featured = getFeaturedJourney();

  return (
    <section
      id="featured-journey"
      tabIndex={-1}
      aria-labelledby="featured-heading"
      className="on-dark bg-midnight text-ivory focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 py-20 md:grid-cols-12 md:gap-12 md:px-8 md:py-28 lg:px-16">
        <Reveal className="md:col-span-6">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[12px] bg-deep-teal">
            <Image
              src="/images/amalfi-sunset.jpg"
              alt="Positano glowing in low sunset light on the Amalfi Coast"
              fill
              sizes="(max-width: 767px) calc(100vw - 40px), 50vw"
              className="object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.1} className="md:col-span-5 md:col-start-8">
          <p className="eyebrow text-champagne">Journey preview · M1</p>
          <h2
            id="featured-heading"
            className="font-editorial mt-5 text-[40px] leading-[1.08] md:text-[58px]"
          >
            {featured.title}
          </h2>
          <p className="mt-5 text-[13px] uppercase tracking-[0.16em] text-champagne">
            {featured.featuredMetadata}
          </p>
          <span className="hairline-gold my-7 block h-px w-12" aria-hidden="true" />
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-ivory/80">
            {featured.summary}
          </p>
          <p className="mt-8 max-w-[42ch] text-[12px] leading-relaxed text-ivory/65">
            Full day-by-day journey details are planned for M2. This static preview does not open a
            journey route.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
