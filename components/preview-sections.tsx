import { ButtonLink } from "@/components/button";

export function PreviewSections() {
  return (
    <>
      <section
        id="planner-preview"
        tabIndex={-1}
        aria-labelledby="planner-preview-heading"
        className="bg-ivory py-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text md:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">The planner</p>
          <h2
            id="planner-preview-heading"
            className="font-editorial mt-4 max-w-[620px] text-[38px] leading-[1.08] text-charcoal md:text-[50px]"
          >
            An itinerary, <em className="font-normal italic">considered.</em>
          </h2>
          <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
            Choose the places that call to you, shape each stay to your own pace and see the
            rhythm of the whole journey come together. Your itinerary is kept in this browser
            so you can return to it whenever you like.
          </p>
          <div className="mt-8">
            <ButtonLink href="/planner" variant="primary" arrow>
              Plan your journey
            </ButtonLink>
          </div>
        </div>
      </section>

      <section
        id="concierge-preview"
        tabIndex={-1}
        aria-labelledby="concierge-preview-heading"
        className="bg-sand py-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text md:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">Concierge</p>
          <h2
            id="concierge-preview-heading"
            className="font-editorial mt-4 max-w-[620px] text-[38px] leading-[1.08] text-charcoal md:text-[50px]"
          >
            A journey shaped <em className="font-normal italic">around you.</em>
          </h2>
          <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
            Share a demo inquiry for review. This does not send an email, confirm availability
            or a booking, or promise a concierge response.
          </p>
          <div className="mt-8">
            <ButtonLink href="/concierge" variant="primary" arrow>
              Open concierge form
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
