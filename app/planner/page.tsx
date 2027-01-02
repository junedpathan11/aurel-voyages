import type { Metadata } from "next";
import { Planner } from "@/components/planner";
import { SiteHeader } from "@/components/site-header";
import { getDestinations } from "@/lib/data";
import { socialMetadata } from "@/lib/seo";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Plan your journey",
  description:
    "Compose a private journey around Kyoto, Rajasthan, the Amalfi Coast and Cape Town, with your itinerary saved in this browser.",
  ...socialMetadata({
    title: "Plan your journey — Aurel Voyages",
    description:
      "Compose a private journey around Kyoto, Rajasthan, the Amalfi Coast and Cape Town, with your itinerary saved in this browser.",
    path: "/planner",
  }),
  robots: { index: true, follow: true },
};

/**
 * Server-rendered shell and database-backed catalog only. Planner state is
 * browser-local (versioned localStorage) and is never sent to or cached by the
 * public page. Server HTML and the first client render are both empty.
 */
export default async function PlannerPage() {
  const destinations = await getDestinations();
  const catalog = destinations.map((destination) => ({
    id: destination.id,
    name: destination.name,
    country: destination.country,
  }));

  return (
    <>
      <SiteHeader variant="default" activeHref="/planner" />
      <main>
        <noscript>
          <div className="mx-auto max-w-[1280px] px-5 pt-6 md:px-8 lg:px-16">
            <p className="rounded-[4px] border border-gold-text/40 bg-sand px-4 py-3 text-[14px] leading-relaxed text-charcoal">
              Interactive journey planning requires JavaScript. You can still explore our
              destinations and the demo concierge form using the navigation above.
            </p>
          </div>
        </noscript>
        <section aria-labelledby="planner-heading" className="bg-ivory pb-24 pt-14 md:pb-32 md:pt-20">
          <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
            <p className="eyebrow text-gold-text">The planner</p>
            <h1
              id="planner-heading"
              className="font-editorial mt-5 text-[46px] leading-[1.02] tracking-[-0.015em] text-charcoal md:text-[72px]"
            >
              Plan your journey
            </h1>
            <p className="font-editorial mt-4 text-[24px] italic leading-[1.25] text-muted md:text-[30px]">
              A journey shaped around you.
            </p>
            <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />

            <div className="mt-10 md:mt-14">
              <Planner catalog={catalog} />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
