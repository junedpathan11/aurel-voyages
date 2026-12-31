# Aurel Voyages

A premium, cinematic luxury travel portfolio built with Next.js App Router, strict TypeScript, Tailwind CSS and Motion (with PostgreSQL + Prisma reserved for later milestones). The design direction is documented in the [Design & Architecture Handoff](docs/Aurel-Voyages-Design-and-Architecture-Handoff.md), with change logs against the previously approved baseline (`docs/handoff-baseline.md`).

> **Milestone status: M1 — Design and Content Foundation only. The independent reviewer has approved the visual direction, canonical content foundation and all seven JPEG selections/source-license records; this correction candidate awaits final review and is not approved for merging.**
> The homepage at `/` is a **static design and content preview**. Database, canonical routes (`/destinations`, `/journeys/[slug]`, `/planner`, `/concierge`), discovery filters, planner state, concierge API, CI workflows, Vercel configuration and production video playback are **not implemented**. Navigation uses real in-page anchors to explicit static preview sections; no M2 route is introduced.
> Reviewer-only design specimens are separated at **`/design-foundation`** and are not part of the customer-facing homepage.

## Demo content disclosure

All destination descriptions, journey titles, summaries and the canonical journey presentation are **illustrative portfolio demo content**. No availability, pricing, reviews, real bookings, real concierge responses or creator/property endorsements are implied. The canonical dataset contains four destinations (Kyoto, Rajasthan, Amalfi Coast, Cape Town) and six journeys; journey counts are derived from relations in `lib/content.ts`. Deterministic planner rules are preserved for M3 but no planner is active in M1.

## What M1 includes

- Deep teal / charcoal / ivory / champagne gold design tokens with calculated WCAG AA text pairings (`lib/tokens.ts`, `app/globals.css`).
- Self-hosted Cormorant Garamond and Inter via `next/font/local`, with complete OFL 1.1 texts and original copyright notices in `src/fonts/`.
- Original `AV | AUREL VOYAGES` monogram wordmark and responsive navigation. The mobile drawer is a non-modal native `<details>` disclosure with a normal-flow no-JavaScript fallback, Escape/summary and outside-focus/pointer dismissal (preserving outside focus), anchor focus transfer, breakpoint-safe focus release and unobstructed no-JS anchor and keyboard navigation.
- Shared UI components (`components/`) and six canonical journey / four destination content records. M1 destination cards are static rather than misleading links.
- Cinematic art-directed hero (wide desktop + portrait mobile crops of one reviewed photograph), strengthened destination-card scrims, finite 4.8s camera drift, staggered noninteractive headline reveal, focus-safe Motion reveals and restrained card hover zoom. Reduced-motion and no-JS fallbacks keep content immediately readable. The independent reviewer completed visual/source-license review of all seven JPEGs; local derivative checks are not upstream-byte verification.
- Honest static planner (M3) and concierge (M4) preview sections; journey detail and concierge CTAs do not point to unrelated design specimens.
- Image provenance/attribution manifest (`docs/image-attributions.md`, `lib/image-manifest.ts`), font manifest (`lib/font-manifest.ts`) and footer **Image credits** disclosure. The reviewer’s completed JPEG approval is distinguished from implementation-agent local checks and the separate font-review status.
- Design/motion specification (`docs/design-and-motion-spec.md`) and video sourcing, optimization and fallback policy (`docs/video-assets.md`).
- Automated unit, visual, responsive, keyboard, reduced-motion and accessibility tests plus captured desktop/mobile evidence in `evidence/`, including a full mobile-page capture.

## Supported runtime and setup

Tested with **Node.js v22.22.3 and npm 10.9.8**. The supported range is **Node.js >=22.12.0 <23**, matching Vitest 5.1.2’s Node 22.12 minimum; `.nvmrc` selects Node 22.12.0 and `package.json` records the npm version. Use the lockfile for a clean, reproducible install:

```bash
npm ci
npm run dev            # http://localhost:3000
```

Production verification:

```bash
npm run typecheck
npm run lint
npm run test           # Vitest unit tests
npm run build
npm run test:e2e       # Playwright visual + accessibility checks
```

Playwright uses the standard browser installed by `npx playwright install chromium`. In this implementation sandbox, where the Playwright CDN was unreachable, checks used a locally available Chromium 158 binary via `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` and `PLAYWRIGHT_CHROMIUM_LIB_PATH`; those variables are optional with a normal Playwright browser install. Exact command results, environment versions and limitations are in [docs/verification.md](docs/verification.md).

## Visual evidence

- `evidence/desktop-hero.png` — 1440×1000 cinematic hero
- `evidence/desktop-collection.png` — asymmetric journey collection
- `evidence/desktop-full.png` — full desktop page
- `evidence/mobile-hero.png` — 390×844 stacked hero
- `evidence/mobile-collection.png` — mobile destination cards
- `evidence/mobile-menu.png` — full-height mobile navigation drawer
- `evidence/mobile-full.png` — full mobile page

## Image and font credits

The independent reviewer completed visual/source-license review of all seven deployed JPEGs on 2026-12-31. Six photographs have reviewed [Unsplash License](https://unsplash.com/license) source/license records with voluntary credits. Kyoto has a reviewed CC BY-SA 4.0 source record with Basile Morin’s required attribution, change notice and share-alike terms. Full source URLs, creators, locations, review dates, modifications and review status are in [docs/image-attributions.md](docs/image-attributions.md) and surfaced in the footer. Local derivative checks do not claim byte-for-byte upstream download verification:

- Sebastian Leonhardt (@icarium_imagery) — Amalfi hero (wide and portrait crops)
- Khachik Simonian (@khachiksimonian) — Amalfi Coast / Positano at sunset
- Basile Morin — Yasaka Pagoda (Hokan-ji), Higashiyama-ku, Kyoto; CC BY-SA 4.0, adapted image with attribution/share-alike notice
- Josephine Thomas (@jouzfine) — Jaisalmer Fort, Rajasthan
- Luqman Hariz (@luqlife) — Hawa Mahal, Rajasthan
- xandro Vandewalle (@xandrovandewalle) — Table Mountain, Cape Town

The attached AI-generated concept mockups are **not deployed** as destination photography. Cormorant Garamond and Inter are distributed under SIL OFL 1.1; see `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt` for the complete applicable license and original notices. The completed JPEG review is separate from the font records’ existing independent-review status.

## Known gaps / deferred to M2–M5

- No hero video playback: no independently approved licensed video asset was available; the implementation-checked static poster is used as a design preview. The seven JPEGs have completed independent visual/source-license review, Kyoto’s CC BY-SA record is documented, and the separate video limitation is described in `docs/video-assets.md`.
- No PostgreSQL/Prisma data layer, canonical public routes, discovery filters, interactive planner, concierge endpoint, SEO sitemap/robots, CI workflows or Vercel deployment configuration yet (authorized scope is M1 only).
- Visual polish and motion behavior are verified in Chromium; WebKit/Firefox checks are part of the later release-testing milestone.
- Final correction-candidate review is still required; the completed M1 visual/content and seven-JPEG review is recorded above. This M1 package is not approved for merging.
