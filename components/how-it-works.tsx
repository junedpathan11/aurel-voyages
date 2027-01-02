import { Reveal } from "@/components/reveal";

/**
 * Concise "How it works" (M4.5A). Three steps describing the real planner
 * rules and the demo concierge, in place of a longer text-only explanation.
 * The figures mirror the planner limits enforced in lib/planner.ts.
 */
const steps = [
  {
    number: "01",
    title: "Choose your places",
    body: "Select up to four destinations from the collection, then add the journeys that suit them.",
  },
  {
    number: "02",
    title: "Set the pace",
    body: "Give each stay one to seven days, up to fourteen days in total. Every stop keeps its own rhythm.",
  },
  {
    number: "03",
    title: "Ask for a concierge review",
    body: "Send a demo inquiry with your itinerary for review. Nothing is booked, and no reply is guaranteed.",
  },
] as const;

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      tabIndex={-1}
      aria-labelledby="how-it-works-heading"
      className="bg-sand py-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-text md:py-28"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
          <div className="md:col-span-7">
            <p className="eyebrow text-gold-text">How it works</p>
            <h2
              id="how-it-works-heading"
              className="font-editorial mt-4 text-[38px] leading-[1.08] text-charcoal md:text-[52px]"
            >
              Three steps to <em className="font-normal italic">a considered plan.</em>
            </h2>
          </div>
        </div>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-[12px] border border-charcoal/10 bg-charcoal/10 md:mt-16 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.number} className="bg-ivory p-7 md:p-9">
              <Reveal delay={index * 0.06}>
                <p className="font-editorial text-[44px] leading-none text-gold-text" aria-hidden="true">
                  {step.number}
                </p>
                <h3 className="font-editorial mt-6 text-[26px] leading-[1.15] text-charcoal md:text-[28px]">
                  {step.title}
                </h3>
                <p className="mt-3 max-w-[36ch] text-[14px] leading-relaxed text-muted">{step.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
