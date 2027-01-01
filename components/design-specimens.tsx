import Link from "next/link";
import { Button, ButtonLink } from "@/components/button";
import { Wordmark } from "@/components/wordmark";
import { colors } from "@/lib/tokens";

const palette = [
  { token: "Midnight", value: colors.midnight, use: "Hero & cinematic bands" },
  { token: "Deep teal", value: colors.deepTeal, use: "Elevated dark surface" },
  { token: "Charcoal", value: colors.charcoal, use: "Primary ink & buttons" },
  { token: "Ivory", value: colors.ivory, use: "Primary page surface" },
  { token: "Sand", value: colors.sand, use: "Quiet editorial surface" },
  { token: "Champagne", value: colors.champagne, use: "Rules & dark-surface accents" },
  { token: "Gold text", value: colors.goldText, use: "Accessible gold on ivory" },
] as const;

const motionPlan = [
  { number: "01", title: "Cinematic hero", detail: "One finite 4.8s camera drift, implementation-checked static poster fallback; M1 JPEG review completed and production video deferred." },
  { number: "02", title: "Typography", detail: "Gentle staggered headline reveal with opacity and transform only." },
  { number: "03", title: "Scroll", detail: "Focus-safe editorial reveals; no hidden interactive descendants." },
  { number: "04", title: "Cards", detail: "Restrained image zoom on hover; smooth button and link transitions." },
  { number: "05", title: "Journey details", detail: "Day-by-day storytelling and keyboard-accessible gallery — implemented in M2 from PostgreSQL." },
  { number: "06", title: "Planner", detail: "Smooth stop reordering, accordions and animated summary (M3)." },
] as const;

export function DesignSpecimens() {
  return (
    <section id="design-foundation" aria-labelledby="foundation-heading" className="bg-ivory py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
        <div className="flex flex-col gap-4 border-b border-charcoal/15 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-gold-text">M1 · Reviewer reference</p>
            <h2
              id="foundation-heading"
              className="font-editorial mt-4 text-[38px] leading-[1.08] text-charcoal md:text-[56px]"
            >
              Identity &amp; <em className="font-normal italic">craft.</em>
            </h2>
          </div>
          <p className="max-w-[46ch] text-[13px] leading-relaxed text-muted">
            M1 visual direction and JPEG review completed and merged; M2 public pages now render
            this system from PostgreSQL. This reviewer-only page is separate from the customer-facing
            homepage. Link specimens return to the M1 preview collection.
          </p>
        </div>

        <div className="mt-14 grid gap-14 md:grid-cols-12 md:gap-10">
          <div className="md:col-span-5">
            <h3 className="eyebrow text-gold-text">Wordmark &amp; type</h3>
            <div className="mt-6 rounded-[12px] bg-midnight p-8 text-ivory">
              <Wordmark staticMark />
              <p className="font-editorial mt-8 text-[38px] leading-[1.08]">
                The <em className="font-normal italic">art</em> of going further.
              </p>
            </div>
            <div className="mt-5 space-y-2 text-[13px] text-muted">
              <p>
                <span className="font-medium text-charcoal">Display</span> — Cormorant Garamond,
                self-hosted (300–500, roman &amp; italic)
              </p>
              <p>
                <span className="font-medium text-charcoal">Body &amp; UI</span> — Inter,
                self-hosted (400–600)
              </p>
            </div>
          </div>

          <div className="md:col-span-7">
            <h3 className="eyebrow text-gold-text">Color tokens</h3>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {palette.map((swatch) => (
                <div key={swatch.token} className="rounded-[8px] border border-charcoal/10 p-3">
                  <div
                    className="h-14 w-full rounded-[4px] border border-charcoal/10"
                    style={{ backgroundColor: swatch.value }}
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-[12px] font-medium text-charcoal">{swatch.token}</p>
                  <p className="text-[11px] tracking-wide text-muted">{swatch.value}</p>
                  <p className="mt-1 text-[11px] leading-snug text-muted">{swatch.use}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              Champagne is reserved for decorative rules and accents on dark surfaces; it does not
              meet text contrast on ivory. Gold text (#7A6238) is used on light surfaces instead.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-12 border-t border-charcoal/15 pt-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <h3 className="eyebrow text-gold-text">Controls</h3>
            <div className="mt-6 flex flex-col items-start gap-3">
              <ButtonLink href="/#destinations" variant="primary" arrow>
                Primary link specimen
              </ButtonLink>
              <ButtonLink href="/#destinations" variant="champagne">
                Champagne link specimen
              </ButtonLink>
              <ButtonLink href="/#destinations" variant="secondary" className="text-charcoal">
                Secondary link specimen
              </ButtonLink>
              <Button variant="primary" disabled>
                Disabled state specimen
              </Button>
              <div className="on-dark mt-2 flex w-full flex-col gap-3 rounded-[8px] bg-midnight p-5">
                <ButtonLink href="/#destinations" variant="inverse" arrow className="w-full md:w-auto">
                  Inverse link specimen
                </ButtonLink>
                <ButtonLink href="/#destinations" variant="text" className="self-start text-ivory">
                  Text link on dark
                </ButtonLink>
              </div>
            </div>
          </div>

          <div id="motion-direction" className="md:col-span-7">
            <h3 className="eyebrow text-gold-text">Motion direction</h3>
            <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {motionPlan.map((item) => (
                <div key={item.number} className="border-t border-charcoal/12 pt-3">
                  <p className="text-[11px] font-medium tracking-[0.2em] text-gold-text">
                    {item.number}
                  </p>
                  <p className="mt-1 text-[14px] font-medium text-charcoal">{item.title}</p>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">{item.detail}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-[12px] leading-relaxed text-muted">
              Timing is 150–250ms for UI transitions and up to 900ms for editorial reveals, using
              cubic-bezier(0.22, 1, 0.36, 1). prefers-reduced-motion removes nonessential movement
              and keeps every element in its final readable state.
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-charcoal/15 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="eyebrow text-gold-text">Review boundary</p>
          <p className="max-w-[68ch] text-[13px] leading-relaxed text-muted">
            This page is an M1 design reference only. It is not a customer journey, planner or
            concierge flow; return to the <Link href="/" className="underline decoration-gold-text underline-offset-4">homepage</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
