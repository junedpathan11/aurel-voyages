import { Wordmark } from "@/components/wordmark";
import { imageCredits } from "@/lib/image-manifest";

export function SiteFooter() {
  return (
    <footer className="on-dark bg-midnight text-ivory">
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-8 md:py-20 lg:px-16">
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:gap-16">
          <div>
            <Wordmark staticMark />
            <p className="font-editorial mt-7 max-w-md text-[26px] leading-[1.2] text-ivory/90">
              The art of going further, composed one journey at a time.
            </p>
            <p className="mt-5 max-w-md text-[13px] leading-relaxed text-ivory/65">
              M1 design and content foundation. All destinations, journeys and copy shown here are
              illustrative demo content; no availability, pricing or booking is offered.
            </p>
          </div>

          <div className="md:justify-self-end md:max-w-sm md:w-full">
            <p className="eyebrow text-champagne">Image credits</p>
            <p className="mt-4 text-[13px] leading-relaxed text-ivory/70">
              Independent visual and source/license review was completed for all seven deployed
              JPEGs on 2026-12-31. Kyoto retains its Basile Morin/CC BY-SA 4.0 credit, license link,
              change notice and share-alike terms. Local derivative checks are not upstream byte
              verification; full records are in the attribution manifest.
            </p>
            <details className="mt-4 border-t border-ivory/15 pt-4 text-[12px] leading-relaxed text-ivory/65">
              <summary className="cursor-pointer list-none uppercase tracking-[0.16em] text-champagne marker:hidden">
                View all credits ({imageCredits.length} assets)
              </summary>
              <ul className="mt-4 space-y-3">
                {imageCredits.map((credit) => (
                  <li key={credit.path} className="border-b border-ivory/10 pb-3 last:border-b-0">
                    <span className="text-ivory/90">{credit.creator}</span>{" "}
                    <span className="text-ivory/55">({credit.creatorHandle})</span> —{" "}
                    <a
                      href={credit.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-ivory/30 underline-offset-2 hover:text-champagne"
                    >
                      {credit.represents}
                    </a>
                    <span className="block text-ivory/50">
                      <a
                        href={credit.licenseUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="underline decoration-ivory/30 underline-offset-2 hover:text-champagne"
                      >
                        {credit.licenseName}
                      </a>
                      {` · ${credit.requiredAttribution}`}
                      {credit.approvalStatus === "independent-review-approved" ? (
                        <span className="block">
                          Independent visual/source-license review approved · 2026-12-31
                        </span>
                      ) : null}
                    </span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-[11px] uppercase tracking-[0.2em] text-ivory/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Aurel Voyages — Portfolio concept</span>
          <span>M1 · Design &amp; content foundation</span>
        </div>
      </div>
    </footer>
  );
}
