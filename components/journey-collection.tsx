import { DestinationCard } from "@/components/destination-card";
import { Reveal } from "@/components/reveal";
import { destinations } from "@/lib/content";

export function JourneyCollection() {
  const [kyoto, rajasthan, amalfi, capeTown] = destinations;

  return (
    <section
      id="destinations"
      aria-labelledby="collection-heading"
      className="bg-ivory py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-8 lg:px-16">
        <div className="grid gap-8 md:grid-cols-12 md:items-end md:gap-6">
          <div className="md:col-span-7">
            <p className="eyebrow text-gold-text">Curated destinations</p>
            <h2
              id="collection-heading"
              className="font-editorial mt-5 text-[42px] leading-[1.02] tracking-[-0.015em] text-charcoal md:text-[68px]"
            >
              The journey
              <br />
              <em className="font-normal italic">collection.</em>
            </h2>
            <span className="hairline-gold mt-7 block h-px w-14" aria-hidden="true" />
          </div>
          <p className="max-w-[36ch] text-[15px] leading-relaxed text-muted md:col-span-4 md:col-start-9 md:pb-2">
            Four regions, six considered journeys. Each is composed around quiet access,
            exceptional stays and the freedom to linger.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-y-10 md:mt-20 md:grid-cols-12 md:gap-x-6 md:gap-y-20">
          {kyoto ? (
            <Reveal className="md:col-span-5">
              <DestinationCard
                destination={kyoto}
                index={1}
                aspectClassName="aspect-[4/5]"
                href="#featured-journey"
              />
            </Reveal>
          ) : null}
          {rajasthan ? (
            <Reveal delay={0.08} className="md:col-span-6 md:col-start-7 md:mt-24">
              <DestinationCard
                destination={rajasthan}
                index={2}
                aspectClassName="aspect-[5/4]"
                href="#featured-journey"
              />
            </Reveal>
          ) : null}
          {amalfi ? (
            <Reveal className="md:col-span-6">
              <DestinationCard
                destination={amalfi}
                index={3}
                aspectClassName="aspect-[5/4]"
                href="#featured-journey"
              />
            </Reveal>
          ) : null}
          {capeTown ? (
            <Reveal delay={0.08} className="md:col-span-5 md:col-start-8 md:mt-20">
              <DestinationCard
                destination={capeTown}
                index={4}
                aspectClassName="aspect-[4/5]"
                href="#featured-journey"
              />
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
