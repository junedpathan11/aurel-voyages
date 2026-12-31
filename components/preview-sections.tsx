export function PreviewSections() {
  return (
    <>
      <section
        id="planner-preview"
        tabIndex={-1}
        aria-labelledby="planner-preview-heading"
        className="bg-ivory py-16 focus-visible:outline-2 focus-visible:outline-offset-4 md:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">Planner · M3</p>
          <h2
            id="planner-preview-heading"
            className="font-editorial mt-4 max-w-[620px] text-[38px] leading-[1.08] text-charcoal md:text-[50px]"
          >
            An itinerary, <em className="font-normal italic">considered.</em>
          </h2>
          <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
            This is a static M1 preview, not an active planner. Stop editing, reordering, saved
            state and animated summaries are deferred to M3; no itinerary is submitted.
          </p>
        </div>
      </section>

      <section
        id="concierge-preview"
        tabIndex={-1}
        aria-labelledby="concierge-preview-heading"
        className="bg-sand py-16 focus-visible:outline-2 focus-visible:outline-offset-4 md:py-24"
      >
        <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
          <p className="eyebrow text-gold-text">Concierge · M4</p>
          <h2
            id="concierge-preview-heading"
            className="font-editorial mt-4 max-w-[620px] text-[38px] leading-[1.08] text-charcoal md:text-[50px]"
          >
            A journey shaped <em className="font-normal italic">around you.</em>
          </h2>
          <p className="mt-5 max-w-[62ch] text-[14px] leading-relaxed text-muted">
            Concierge requests and responses are deferred to M4. No message is sent and no real
            availability or booking is implied by this preview.
          </p>
        </div>
      </section>
    </>
  );
}
