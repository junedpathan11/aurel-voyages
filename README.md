# Aurel Voyages

A premium, cinematic luxury travel portfolio built with Next.js App Router, TypeScript strict, Tailwind CSS, Motion and (in later milestones) PostgreSQL + Prisma. The design direction is documented in the [revised Design & Architecture Handoff](docs/Aurel-Voyages-Design-and-Architecture-Handoff.md), with a complete change log against the previously approved baseline (`docs/handoff-baseline.md`).

> **Milestone status: M1 — Design and Content Foundation only.**
> The homepage at `/` is a **static design and content foundation preview** for independent review. It is not the M2 production homepage. Database, canonical routes (`/destinations`, `/journeys/[slug]`, `/planner`, `/concierge`), discovery filters, planner state, concierge API, CI workflows, Vercel configuration and production video playback are **not implemented**. The preview's navigation uses in-page anchors to keep all three labels usable without broken links.

## Demo content disclosure

All destination descriptions, journey titles, summaries and the featured-journey presentation are **illustrative portfolio demo content**. No availability, pricing, reviews, real bookings, real concierge responses or creator/property endorsements are implied. The canonical dataset contains four destinations (Kyoto, Rajasthan, Amalfi Coast, Cape Town) and six journeys; journey counts are derived from relations in `lib/content.ts`.

## What M1 includes

- Deep teal / charcoal / ivory / champagne gold design tokens with verified WCAG AA text pairings (`lib/tokens.ts`, `app/globals.css`).
- Self-hosted Cormorant Garamond and Inter via `next/font/local` (OFL subsets from `@fontsource`, no runtime CDN).
- Original `AV | AUREL VOYAGES` monogram wordmark and responsive navigation (desktop links + accessible mobile drawer).
- Shared UI components (`components/`) and six canonical journey / four destination content records.
- Cinematic art-directed hero (wide desktop + portrait mobile crops of one licensed photograph), scrim, CSS staggered headline reveal, subtle camera drift, Motion scroll reveals and restrained card hover zoom. Reduced-motion and no-JS fallbacks keep content immediately readable.
- Image licensing manifest (`docs/image-attributions.md`, `lib/image-manifest.ts`) and footer **Image credits** disclosure.
- Design/motion specification (`docs/design-and-motion-spec.md`) and video sourcing, optimization and fallback policy (`docs/video-assets.md`).
- Automated unit, visual, responsive and accessibility tests plus captured desktop/mobile evidence in `evidence/`.

## Local setup

```bash
npm install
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

Playwright uses the standard browser installed by `npx playwright install chromium`. In this implementation sandbox, where the Playwright CDN was unreachable, evidence was captured against a locally available Chromium 158 binary via `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` and `PLAYWRIGHT_CHROMIUM_LIB_PATH`; those variables are optional and can be omitted in CI or local setups with a normal Playwright browser install.

## Visual evidence

- `evidence/desktop-hero.png` — 1440×1000 cinematic hero
- `evidence/desktop-collection.png` — asymmetric journey collection
- `evidence/desktop-full.png` — full desktop page
- `evidence/mobile-hero.png` — 390×844 stacked hero
- `evidence/mobile-collection.png` — mobile destination cards
- `evidence/mobile-menu.png` — mobile navigation drawer

## Image credits

All seven deployed photographs are under the free [Unsplash License](https://unsplash.com/license) (commercial use and modification permitted, attribution voluntary). Full source URLs, creators, review dates and modifications are in [docs/image-attributions.md](docs/image-attributions.md) and surfaced in the footer:

- Sebastian Leonhardt (@icarium_imagery) — Amalfi hero (wide and portrait crops)
- Khachik Simonian (@khachiksimonian) — Amalfi Coast / Positano at sunset
- insung yoon (@insungpandora) — Kyoto pagoda and cherry blossoms
- Josephine Thomas (@jouzfine) — Jaisalmer Fort, Rajasthan
- Luqman Hariz (@luqlife) — Hawa Mahal, Rajasthan
- xandro Vandewalle (@xandrovandewalle) — Table Mountain, Cape Town

The attached AI-generated concept mockups are **not deployed** as destination photography. Fonts (Cormorant Garamond, Inter) are SIL Open Font License 1.1.

## Known gaps / deferred to M2–M5

- No hero video playback: no approved licensed video asset was available; static poster used and limitation documented in `docs/video-assets.md`.
- No PostgreSQL/Prisma data layer, canonical public routes, discovery filters, interactive planner, concierge endpoint, SEO sitemap/robots, CI workflows or Vercel deployment configuration yet (authorized scope is M1 only).
- Visual polish and motion behavior are verified in Chromium; WebKit/Firefox checks are part of the later release-testing milestone.
