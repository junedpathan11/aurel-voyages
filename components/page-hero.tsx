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
 * photography with the tested deep-teal scrim, inverse site header overlaid,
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
      {/* Detail-page scrim: the homepage hero scrim plus a stronger overall
          and lower wash. This layer exists only on detail heroes (the
          homepage hero treatment is unchanged) and is verified by rendered
          contrast tests against every canonical detail photograph. */}
      <div className="absolute inset-0 z-[5] bg-midnight/45" aria-hidden="true" />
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
      <div className="hero-scrim absolute inset-0 z-10" aria-hidden="true" />

      <SiteHeader activeHref={activeHref} variant="inverse" />

      <div className="relative z-20 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-end px-5 pb-16 pt-36 md:px-8 md:pb-20 md:pt-44 lg:px-16">
        {children}
      </div>
    </section>
  );
}
