import type { Metadata } from "next";
import { ConciergeForm } from "@/components/concierge-form";
import { SiteHeader } from "@/components/site-header";
import { socialMetadata } from "@/lib/seo";

const description =
  "Save a demo Aurel Voyages inquiry for review. This portfolio form does not send email, confirm a booking or promise a concierge response.";

export const metadata: Metadata = {
  title: "Concierge",
  description,
  ...socialMetadata({
    title: "Concierge — Aurel Voyages",
    description,
    path: "/concierge",
  }),
  robots: { index: true, follow: true },
};

export default function ConciergePage() {
  return (
    <>
      <SiteHeader variant="default" activeHref="/concierge" />
      <main>
        <section
          aria-labelledby="concierge-heading"
          className="bg-ivory pb-24 pt-14 md:pb-32 md:pt-20"
        >
          <div className="mx-auto grid max-w-[1280px] gap-12 px-5 md:grid-cols-12 md:gap-12 md:px-8 lg:px-16">
            <div className="md:col-span-5 md:pt-6">
              <p className="eyebrow text-gold-text">Concierge</p>
              <h1
                id="concierge-heading"
                className="font-editorial mt-5 text-[46px] leading-[1.04] tracking-[-0.015em] text-charcoal md:text-[68px]"
              >
                A journey shaped <em className="font-normal italic">around you.</em>
              </h1>
              <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />
              <p className="mt-6 max-w-[46ch] text-[16px] leading-relaxed text-muted">
                Tell us what draws you to a destination or journey. Your demo inquiry is saved for
                review; no email is delivered and no booking is confirmed.
              </p>
              <div className="mt-8 rounded-[12px] border border-charcoal/10 bg-sand p-6">
                <p className="eyebrow text-gold-text">Demo only</p>
                <p className="mt-3 max-w-[42ch] text-[14px] leading-relaxed text-charcoal/80">
                  This portfolio experience does not provide a real concierge response, availability,
                  pricing or booking service. Your planner remains in your browser and is never sent
                  automatically.
                </p>
              </div>
            </div>
            <div className="md:col-span-6 md:col-start-7">
              <ConciergeForm />
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
