import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Page not found",
  description: "This Aurel Voyages page does not exist. Return home or browse the destinations.",
  alternates: { canonical: "/404" },
  robots: { index: false, follow: false },
};

/**
 * Branded 404 for unknown routes and unknown destination/journey slugs
 * (dynamic pages call `notFound()` when the database has no matching slug).
 */
export default function NotFoundPage() {
  return (
    <>
      <SiteHeader variant="default" />
      <main>
        <section aria-labelledby="not-found-heading" className="bg-ivory py-24 md:py-32">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <p className="eyebrow text-gold-text">404 · Not found</p>
            <h1
              id="not-found-heading"
              className="font-editorial mt-5 max-w-[720px] text-[46px] leading-[1.05] text-charcoal md:text-[72px]"
            >
              This path is <em className="font-normal italic">unwalked.</em>
            </h1>
            <p className="mt-6 max-w-[52ch] text-[15px] leading-relaxed text-muted">
              The page you asked for does not exist — it may have moved, or the destination or
              journey name may be mistyped. No content was served from this address.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <ButtonLink href="/" variant="primary" arrow>
                Return home
              </ButtonLink>
              <ButtonLink href="/destinations" variant="secondary" className="text-charcoal">
                Browse destinations
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
