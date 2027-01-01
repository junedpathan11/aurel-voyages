# Aurel Voyages

A premium, cinematic luxury travel portfolio built with Next.js App Router, strict TypeScript, Tailwind CSS and Motion, with PostgreSQL + Prisma as the data layer for public content. The design direction is documented in the [Design & Architecture Handoff](docs/Aurel-Voyages-Design-and-Architecture-Handoff.md), with change logs against the previously approved baseline (`docs/handoff-baseline.md`).

> **Milestone status: M1 is independently reviewed, approved and merged (PR #1, verified main SHA `25c5cc9a44b1833d2fa68fa4863351d0126a291c`). M2 — Data Layer and Public Pages — is implemented in this candidate and awaits independent review; it is not merged.**
> The homepage at `/`, the destination listing at `/destinations`, destination details at `/destinations/[slug]` and journey details at `/journeys/[slug]` are **server-rendered from PostgreSQL** through a server-only Prisma data layer. There is no mock-data fallback: if the database is unavailable, pages fail honestly instead of serving placeholder content.
> Planner (M3) and Concierge (M4) remain **honest homepage preview sections** (`/#planner-preview`, `/#concierge-preview`); navigation uses functional public routes for Destinations and preview anchors for the deferred milestones. No interactive filters, planner, concierge submission, authentication, payments or production video playback are implemented in M2.
> Reviewer-only design specimens remain separated at **`/design-foundation`** and are not part of the customer-facing homepage.

## Demo content disclosure

All destination descriptions, journey titles, summaries and the canonical journey presentation are **illustrative portfolio demo content**. No availability, pricing, reviews, real bookings, real concierge responses or creator/property endorsements are implied. The canonical dataset contains four destinations (Kyoto, Rajasthan, Amalfi Coast, Cape Town) and six journeys; journey counts are derived from database relations (`_count` in `lib/data.ts`), never stored on destination rows. Deterministic planner rules are preserved for M3 but no planner is active in M2.

## What M1 delivered (merged)

- Deep teal / charcoal / ivory / champagne gold design tokens with calculated WCAG AA text pairings (`lib/tokens.ts`, `app/globals.css`).
- Self-hosted Cormorant Garamond and Inter via `next/font/local`, with complete OFL 1.1 texts and original copyright notices in `src/fonts/`.
- Original `AV | AUREL VOYAGES` monogram wordmark and responsive navigation. The mobile drawer is a non-modal native `<details>` disclosure with a normal-flow no-JavaScript fallback, Escape/summary and outside-focus/pointer dismissal (preserving outside focus), anchor focus transfer, breakpoint-safe focus release and unobstructed no-JS navigation — all preserved unchanged in M2.
- Cinematic art-directed hero (wide desktop + portrait mobile crops of one reviewed photograph), finite 4.8s camera drift, staggered noninteractive headline reveal, focus-safe Motion reveals and restrained card hover zoom, with reduced-motion and no-JS fallbacks.
- Image provenance/attribution manifest (`docs/image-attributions.md`, `lib/image-manifest.ts`), font manifest (`lib/font-manifest.ts`) and footer **Image credits** disclosure. All seven deployed JPEGs completed independent visual/source-license review; Kyoto retains Basile Morin's CC BY-SA 4.0 credit, license link, change notice and share-alike terms.

## What M2 adds

- **PostgreSQL + Prisma 7.10.1** (`@prisma/client` + `@prisma/adapter-pg`, pinned) with a committed schema and migration for `Destination`, `Journey`, `ItineraryItem`, `ConciergeInquiry` and `InquiryRateLimit` (`prisma/schema.prisma`, `prisma/migrations/20261231120000_init/`). Inquiry models are schema-only in M2. Foreign keys (Journey→Destination `RESTRICT`, ItineraryItem→Journey `CASCADE`), unique slugs, a unique `(journeyId, dayNumber)` itinerary key, indexes and domain `CHECK` constraints are enforced by the database.
- **Deterministic seed** (`prisma/seed.ts`, source data in `lib/content.ts`): exactly four destinations, six journeys and 31 ordered itinerary items (one per journey day), preserving canonical ids, slugs, titles, styles, durations and the exact featured metadata `7 days · 6 nights · Private villa · Small group`. Re-running the seed is idempotent and never deletes rows: it upserts by canonical id inside one transaction and verifies exact counts, so unexpected data fails the seed with a full rollback (see Supported runtime and setup).
- **Server-only data layer** (`lib/data.ts`, guarded by `server-only`): typed reads for the homepage, listing and detail pages; `generateStaticParams` + `generateMetadata`; ISR with `revalidate = 3600`. Public content is present in server-rendered HTML; no REST read APIs were introduced. Planner/inquiry data is never cached as public content (M3/M4).
- **Public pages**: `/` (M1 design preserved, now database-backed with functional destination cards and featured-journey link), `/destinations` (editorial heading, two-column desktop / single-column mobile grid, database-derived counts, no M3 filter controls), `/destinations/[slug]` (cinematic hero, breadcrumb, editorial overview, journey cards) and `/journeys/[slug]` (cinematic hero, canonical metadata, overview, accessible gallery where approved imagery supports it, ordered day-by-day itinerary, honest concierge preview). Unknown slugs return proper branded 404s.
- Only the seven previously approved photographs are used, with responsive `next/image` sizing, loading priorities on hero imagery, preserved reduced-motion behaviour and keyboard-accessible gallery controls.
- Tests: seed-data unit integrity, PostgreSQL integration tests (`tests/integration/`), updated M1 navigation/accessibility regressions, new `public-pages` and M2 evidence Playwright specs (axe WCAG 2.2 A/AA on all public route types, bounds at 360/390/768/1024/1440px, no-JS server-rendering checks). Results are recorded in [docs/verification.md](docs/verification.md).

### Dependency decisions (M2 only)

| Package | Version | Why |
|---|---|---|
| `@prisma/client`, `prisma`, `@prisma/adapter-pg` | `7.10.1` (exact) | Prisma 7's TypeScript client + WASM query compiler with the `pg` driver adapter removes the native query-engine binary from the runtime path; `prisma.config.ts` declares the datasource. Prisma 8 is a different platform line (no matching `@prisma/client` 8.x) and was not used. |
| `server-only` | `0.0.1` (exact) | Fails the build if `lib/data.ts` is ever imported from a Client Component. |
| `tsx` | `4.23.18` (dev) | Runs the TypeScript seed (`prisma db seed`). |
| `dotenv` | `17.2.3` (dev) | Loads `.env` for `prisma.config.ts` and the seed script outside Next.js. |

No GSAP, Lenis, Zustand, CMS, Cloudinary, authentication, payment or analytics dependencies were added.

## Supported runtime and setup

Tested with **Node.js v22.22.3 and npm 10.9.8**. The supported range is **Node.js >=22.12.0 <23**; `.nvmrc` selects Node 22.12.0 and `package.json` records the npm version (Prisma 7.10.1 requires `^20.19 || ^22.12 || >=24.0`). A PostgreSQL database (13+) is required for migrations, seeding, builds (pages are prerendered from the database) and local development.

```bash
cp .env.example .env       # then set DATABASE_URL to your PostgreSQL instance
npm ci
npm run db:setup           # prisma generate && migrate deploy && seed
npm run dev                # http://localhost:3000
```

`db:setup` generates the Prisma client first (so a fresh checkout works with no manual ordering), applies the committed migration (`prisma migrate deploy`) and seeds the canonical dataset. `npm run db:seed` likewise regenerates the client before seeding. Seeding is **non-destructive and transactional**: it upserts the canonical 4 destinations, 6 journeys and 31 itinerary items and verifies the exact expected data inside the same transaction — if the database contains unexpected rows the seed fails and rolls back without deleting anything. Resetting a database to the canonical dataset is a separate, explicit operation: `npm run db:reset -- --confirm` (it refuses to run without `--confirm` or `ALLOW_DB_RESET=1`). The reset is atomic — deletion, re-seeding and integrity verification run in a single transaction, so any failure rolls back and leaves the database unchanged; inquiry tables are never touched.

Production verification:

```bash
npm run typecheck
npm run lint
npm run test:unit          # Vitest unit tests (40 tests)
TEST_DATABASE_URL=postgresql://.../aurel_test npm run test:integration   # dedicated test database only; the suite refuses the runtime DATABASE_URL and any nonempty database it did not bootstrap (ownership marker), and never drops schemas or tables
npm run build              # runs `prisma generate` first; requires DATABASE_URL + seeded DB
npm run test:e2e           # Playwright against `next start` (run `npm run build` first)
```

**Build-time and ISR database behaviour:** public pages use `generateStaticParams` with ISR (`revalidate = 3600`), so `next build` queries PostgreSQL at build time and `DATABASE_URL` must point at a migrated, seeded database during production builds — an unreachable database fails the build rather than falling back to mock content. After deployment the failure modes differ by cache state: a request that cannot be served from cache (first hit, or an expired page with no cached copy) surfaces the branded error boundary (`app/error.tsx`) when the database is unreachable, while a failed hourly ISR revalidation of an already-cached page serves the stale cached page and retries in the background, so content stays available but may be outdated until a revalidation succeeds. `lib/data.ts` throws on any database failure; there is no static or mock fallback anywhere.

Playwright uses the standard browser installed by `npx playwright install chromium`. In restricted sandboxes where that CDN is unreachable, checks can point at a locally available Chromium via `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` and `PLAYWRIGHT_CHROMIUM_LIB_PATH`; those variables are optional with a normal Playwright browser install. Exact command results, environment versions and limitations are in [docs/verification.md](docs/verification.md).

## Visual evidence

M1 set (homepage, preserved):

- `evidence/desktop-hero.png` — 1440×1000 cinematic hero
- `evidence/desktop-collection.png` — asymmetric journey collection
- `evidence/desktop-full.png` — full desktop page
- `evidence/mobile-hero.png` — 390×844 stacked hero
- `evidence/mobile-collection.png` — mobile destination cards
- `evidence/mobile-menu.png` — full-height mobile navigation drawer
- `evidence/mobile-full.png` — full mobile page

M2 set (homepage, listing, destination detail, featured journey detail):

- `evidence/desktop-home.png`, `evidence/desktop-destinations.png`, `evidence/desktop-destination-amalfi-coast.png`, `evidence/desktop-journey-amalfi-at-your-own-pace.png` — 1440×1000
- `evidence/mobile-home.png`, `evidence/mobile-destinations.png`, `evidence/mobile-destination-amalfi-coast.png`, `evidence/mobile-journey-amalfi-at-your-own-pace.png` — 390×844 (780×1688 at 2× scale)

Full-page detail evidence, visible keyboard focus, and the open mobile menu on a detail page:

- `evidence/desktop-destination-amalfi-coast-full.png`, `evidence/desktop-journey-amalfi-at-your-own-pace-full.png` — complete detail pages (journey cards, gallery, itinerary timeline)
- `evidence/mobile-destination-amalfi-coast-full.png`, `evidence/mobile-journey-amalfi-at-your-own-pace-full.png`
- `evidence/desktop-journey-card-focus.png`, `evidence/mobile-journey-card-focus.png` — Tab focus ring on a journey card
- `evidence/desktop-journey-gallery-focus.png`, `evidence/mobile-journey-gallery-focus.png` — Tab focus on the gallery Next control
- `evidence/mobile-detail-menu-open.png` — non-modal mobile disclosure open on the Kyoto detail page

Regenerate with `npm run test:e2e:evidence` (requires a production build and seeded database).

## Image and font credits

The independent reviewer completed visual/source-license review of all seven deployed JPEGs on 2026-12-31. Six photographs have reviewed Unsplash License source/license records with voluntary credits. Kyoto has a reviewed CC BY-SA 4.0 source record with Basile Morin’s required attribution, change notice and share-alike terms. Full source URLs, creators, locations, review dates, modifications and review status are in [docs/image-attributions.md](docs/image-attributions.md) and surfaced in the footer. Local derivative checks do not claim byte-for-byte upstream download verification:

- Sebastian Leonhardt (@icarium_imagery) — Amalfi hero (wide and portrait crops)
- Khachik Simonian (@khachiksimonian) — Amalfi Coast / Positano at sunset
- Basile Morin — Yasaka Pagoda (Hokan-ji), Higashiyama-ku, Kyoto; CC BY-SA 4.0, adapted image with attribution/share-alike notice
- Josephine Thomas (@jouzfine) — Jaisalmer Fort, Rajasthan
- Luqman Hariz (@luqlife) — Hawa Mahal, Rajasthan
- xandro Vandewalle (@xandrovandewalle) — Table Mountain, Cape Town

The attached AI-generated concept mockups are **not deployed** as destination photography. Cormorant Garamond and Inter are distributed under SIL OFL 1.1; see `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt` for the complete applicable license and original notices. The completed JPEG review is separate from the font records’ existing independent-review status.

## Known gaps / deferred to M3–M5

- **M3:** destination search and Region/Style filters (URL state, empty state) and the interactive planner. No filter controls are rendered in M2.
- **M4:** concierge form, `POST /api/inquiries`, atomic `InquiryRateLimit` consumption, sitemap/robots and `metadataBase` for absolute Open Graph URLs (build currently warns and falls back to `http://localhost:3000` for social images). The sticky mobile journey CTA arrives with the real form.
- **M5:** CI workflows, deployment configuration, WebKit/Firefox browser matrix and release audit.
- No hero video playback: no independently approved licensed video asset was available; the static poster is used. See `docs/video-assets.md`.
- Browser verification is **Chromium-only**. No discretionary GitHub Actions run was triggered for M2.
