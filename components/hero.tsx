import type { CSSProperties } from "react";
import { getImageProps } from "next/image";
import { ButtonLink } from "@/components/button";
import { SiteHeader, type NavLink } from "@/components/site-header";
import { heroAsset } from "@/lib/content";

interface HeroProps {
  navLinks?: readonly NavLink[];
  activeHref?: string;
}

const heroAlt =
  "Positano's cliffside houses illuminated at blue hour above the Tyrrhenian Sea on the Amalfi Coast";

export function Hero({ navLinks, activeHref }: HeroProps) {
  // Intrinsic dimensions are required by getImageProps when fill is not used.
  // The single img element selects one art-directed source through picture.
  const wide = getImageProps({
    src: heroAsset.wide,
    alt: heroAlt,
    width: 2000,
    height: 1336,
    sizes: "100vw",
    quality: 85,
    priority: true,
    loading: "eager",
    fetchPriority: "high",
  });
  const portrait = getImageProps({
    src: heroAsset.portrait,
    alt: heroAlt,
    width: 1000,
    height: 1670,
    sizes: "100vw",
    quality: 85,
  });

  return (
    <section
      aria-label="Aurel Voyages introduction"
      className="hero-shell on-dark relative isolate flex flex-col bg-midnight text-ivory"
    >
      <picture data-hero-picture className="absolute inset-0 z-0 block h-full w-full overflow-hidden">
        <source media="(max-width: 767px)" srcSet={portrait.props.srcSet} sizes={portrait.props.sizes} />
        <source media="(min-width: 768px)" srcSet={wide.props.srcSet} sizes={wide.props.sizes} />
        <img
          {...wide.props}
          data-hero-image
          alt={heroAlt}
          className="hero-drift h-full w-full object-cover object-[48%_50%] md:object-center"
        />
      </picture>
      <div className="hero-scrim absolute inset-0 z-10" aria-hidden="true" />

      <SiteHeader links={navLinks} activeHref={activeHref} variant="inverse" />

      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-1 flex-col px-5 pb-20 pt-28 md:px-8 md:pb-16 md:pt-[152px] lg:px-16">
        <p
          className="hero-line eyebrow text-champagne"
          style={{ "--line-index": 0 } as CSSProperties}
        >
          Private journeys
        </p>

        <h1 className="font-editorial mt-6 max-w-[720px] text-[46px] font-normal leading-[1.08] tracking-[-0.015em] md:mt-7 md:text-[clamp(4.5rem,7.2vw,6.75rem)] md:leading-[1.02] md:tracking-[-0.02em]">
          <span className="block hero-line" style={{ "--line-index": 1 } as CSSProperties}>
            The <em className="font-normal italic">art</em> of{" "}
          </span>
          <span className="block hero-line" style={{ "--line-index": 2 } as CSSProperties}>
            going{" "}
          </span>
          <span className="block hero-line" style={{ "--line-index": 3 } as CSSProperties}>
            further.
          </span>
        </h1>

        {/* Keep interactive CTAs visible throughout the entrance animation. */}
        <div className="hero-fade mt-10 flex flex-col items-stretch gap-5 md:mt-12 md:flex-row md:items-center md:gap-9">
          <ButtonLink href="/destinations" variant="inverse" arrow className="w-full md:w-auto">
            Explore destinations
          </ButtonLink>
          <ButtonLink
            href="/#concierge-preview"
            variant="text"
            className="font-editorial text-[19px] italic text-ivory decoration-champagne md:text-[21px]"
          >
            Speak with a concierge
          </ButtonLink>
        </div>
      </div>

      <div className="hero-fade absolute z-20 bottom-8 right-5 flex items-center gap-4 md:bottom-10 md:right-16">
        <span className="hairline-gold block h-px w-7 shrink-0" aria-hidden="true" />
        <span className="font-editorial block text-right text-[16px] italic text-ivory md:text-[18px]">
          {heroAsset.caption}
        </span>
      </div>
    </section>
  );
}
