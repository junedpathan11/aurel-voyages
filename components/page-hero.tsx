import type { ReactNode } from "react";
import Image from "next/image";
import { SiteHeader } from "@/components/site-header";

interface PageHeroProps {
  image: string;
  imageAlt: string;
  activeHref?: string;
  children: ReactNode;
}

/**
 * Cinematic detail hero shared by destination and journey pages: approved
 * photography with localised deep-teal gradients, inverse site header overlaid,
 * and breadcrumb/title content in normal flow (server-rendered).
 */
export function PageHero({ image, imageAlt, activeHref, children }: PageHeroProps) {
  return (
    <section aria-label="Introduction" className="on-dark relative isolate flex flex-col bg-midnight text-ivory">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <Image
          src={image}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      {/* M4.5A detail scrim: no uniform full-frame wash. The photograph is
          visible through the middle of the frame; darkening is localised to
          the header band (top), the title block (bottom) and the text side
          (hero-scrim). Rendered contrast tests verify every detail page. */}
      <div
        className="absolute inset-x-0 top-0 z-[6] h-1/2 bg-gradient-to-b from-midnight/75 via-midnight/35 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 z-[6] h-3/4 bg-gradient-to-t from-midnight/92 via-midnight/70 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 top-[22%] z-[6] bg-gradient-to-b from-transparent via-midnight/70 via-[30%] to-midnight/85"
        aria-hidden="true"
      />
      {/* Desktop text-side wash: a light uniform layer behind the hero copy
          so the eyebrow and metadata keep AA contrast. Hidden on mobile, where
          the vertical hero-scrim (globals.css) carries the text contrast and
          leaves the photograph visible. */}
      <div className="absolute inset-0 z-[7] hidden bg-midnight/30 md:block" aria-hidden="true" />
      <div className="hero-scrim absolute inset-0 z-10" aria-hidden="true" />

      <SiteHeader activeHref={activeHref} variant="inverse" />

      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-end px-5 pb-16 pt-36 md:px-8 md:pb-20 md:pt-44 lg:px-16">
        {children}
      </div>
    </section>
  );
}
