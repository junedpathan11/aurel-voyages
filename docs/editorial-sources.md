# M4.5A editorial sources and verification status

**Scope:** best-time-to-visit guidance, destination highlights, signature experiences, journey characteristics and illustrative stays/activities in `lib/editorial.ts` (seeded through `prisma/seed-data.ts`, stored in the additive M4.5A migration).
**Recorded:** 2027-01-02 (M4.5A branch).

## Status

**Seasonal and factual copy is general guidance compiled from secondary sources. It is NOT verified against official sources and is not approved for publication as fact.** The secondary sources disagreed on several dates and figures. Before public release, the owner or a reviewer must check each item below against the listed official source and record the result here.

| Claim area | Secondary sources consulted (web search snippets, not fetched pages) | Official source to verify against | Status |
|---|---|---|---|
| Kyoto: late March–early April (cherry blossom), late May and October (lower crowds), mid-November–early December (autumn colour) | travel.ninja, wandercrafted, when-to-wander, klook | Japan National Tourism Organization (japan.travel) | Unverified. JNTO pages were reachable but did not contain the seasonal claims; not yet confirmed. |
| Rajasthan: October–March cool window; November and February most comfortable; April–June extreme heat | tripmusing, mad4travel, coloursindiatours, experiencemyindia, otatts | India Meteorological Department climate normals; Rajasthan Tourism | Unverified. Sources contradict on some figures. |
| Amalfi Coast: May–mid-June and mid-September–early October best; July–August peak crowds | italyamalficoasttours, Lonely Planet, islepassport, tour-guide.com, italyplanner.com | Amalfi Coast official portal (amalficoast.com) and local municipality pages | Unverified. The official portal's news pages were reachable but did not confirm these seasons. |
| Amalfi Coast road rules (SS163 number-plate scheme) | One secondary source citing ANAS ordinances 337 and 340 | ANAS and the Amalfi municipality | **Not used in any copy.** Excluded because the applicable days conflict between sources. |
| Cape Town: southern right whales in Walker Bay/Hermanus roughly June–November, peak August–October; Winelands harvest roughly February–April; summer south-easter season | capetowncityguide, smoothred, safaridispatch, capetowntravelguide.net | South African National Parks / Overstrand municipality (Hermanus) and a climate data source | Unverified. One source cites 30-year ERA5 means, not fetched. |

## Illustrative stays and activities

Stays and activities describe stay **types** and experiences that match the itinerary copy (for example "stays chosen for their architecture and courtyards"). They name **no hotel, operator, guide or partner**. They imply no partnership, booking, availability, price, rating or guarantee. No review, testimonial or price appears in the editorial content.

## Excluded

- No new photographs were added in M4.5A (see `docs/image-attributions.md`).
- No prices, opening hours, availability, ratings or reviews were added.
- Road-rule and ferry-schedule details were not published because they could not be verified.

## Release gate

Before public release, every row above must be checked against its official source and marked verified with a date, or the affected copy must be removed or reworded as general guidance. Sources that could not be reached from the sandbox are listed as unverified.
