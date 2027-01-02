# M4.5A editorial sources and verification status

**Scope:** best-time-to-visit guidance, destination highlights, signature experiences, journey characteristics and illustrative stays/activities in `lib/editorial.ts` (seeded through `prisma/seed-data.ts`, stored in the additive M4.5A migration).
**Recorded:** 2027-01-02 (M4.5A branch). Updated after the narrowed-claims review: copy now names only sourced months, and every attribution names a source that was actually consulted.

## Status

**Seasonal and factual copy is general guidance compiled from secondary sources. It is NOT verified against official sources and is not approved for publication as fact.** The secondary sources disagreed on several dates and figures. Before public release, the owner or a reviewer must check each item below against the listed official source and record the result here.

| Claim area | Secondary sources consulted (web search snippets, not fetched pages) | Official source to verify against | Status |
|---|---|---|---|
| Kyoto: cherry blossom in spring and autumn foliage; Kyoto busy at peak blossom and foliage; Gion Matsuri float processions on 17 and 24 July | travel.ninja, wandercrafted, when-to-wander, klook | Japan National Tourism Organization (japan.travel) | Unverified. The JNTO spot page was reachable but contained no seasonal or crowd data, so the copy is not attributed to JNTO. Festival dates not yet checked. |
| Rajasthan: coolest sightseeing months December–February with cold desert nights; hot season April–June with desert cities very hot; October and March still warm | tripmusing, mad4travel, coloursindiatours, experiencemyindia, otatts | India Meteorological Department climate normals; Rajasthan Tourism | Unverified. Sources contradict on some figures. Copy contains no specific temperature figures. |
| Amalfi Coast: summer is the busiest period; spring and early autumn are typically quieter; ferry and boat schedules change with the season | italyamalficoasttours, Lonely Planet, islepassport, tour-guide.com, italyplanner.com | Amalfi Coast official portal (amalficoast.com) and local municipality pages | Unverified. The official portal's news pages were reachable but did not confirm these seasons. |
| Amalfi Coast road rules (SS163 number-plate scheme) | One secondary source citing ANAS ordinances 337 and 340 | ANAS and the Amalfi municipality | **Not used in any copy.** Excluded because the applicable days conflict between sources. |
| Cape Town: summer generally warm and mostly dry, with south-easter winds that can affect Table Mountain cableway operations; southern right whales near Hermanus in the southern winter and spring; Winelands busiest at harvest | capetowncityguide, smoothred, safaridispatch, capetowntravelguide.net | South African National Parks / Overstrand municipality (Hermanus) and a climate data source | Unverified. Whale peak months are not stated in copy. Cableway and harvest timing not yet checked. |

## Illustrative stays and activities

Stays and activities describe stay **types** and experiences that match the itinerary copy (for example "stays chosen for their architecture and courtyards"). They name **no hotel, operator, guide or partner**. They imply no partnership, booking, availability, price, rating or guarantee. No review, testimonial or price appears in the editorial content.

## Excluded

- No new photographs were added in M4.5A (see `docs/image-attributions.md`).
- No prices, opening hours, availability, ratings or reviews were added.
- Road-rule and ferry-schedule details were not published because they could not be verified.

## Release gate

Before public release, every row above must be checked against its official source and marked verified with a date, or the affected copy must be removed or reworded as general guidance. Sources that could not be reached from the sandbox are listed as unverified.
