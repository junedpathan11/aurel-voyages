# Aurel Voyages

A premium, cinematic luxury travel portfolio built with Next.js App Router, strict TypeScript, Tailwind CSS and Motion, with PostgreSQL + Prisma as the data layer for public content, URL-driven destination discovery, and a browser-local interactive journey planner. The design direction is documented in the [Design & Architecture Handoff](docs/Aurel-Voyages-Design-and-Architecture-Handoff.md), with change logs against the previously approved baseline (`docs/handoff-baseline.md`).

**Milestone status: M1 merged (PR #1, verified main SHA `25c5cc9a44b1833d2fa68fa4863351d0126a291c`); M2 merged (PR #2, verified main SHA `40b7d4c8e0719831c1c75c47383ce108cfd0ef4c`); M3 — Discovery and Planner — merged (PR #3, verified main SHA `b8dbf5764f5a3a2a77858f7f3a34b8f7c7d9628f`). M4 — Concierge, SEO and performance — is implemented on the pinned M4 branch and awaits independent review; it is not merged.**
> The homepage at `/`, the destination listing at `/destinations`, destination details at `/destinations/[slug]` and journey details at `/journeys/[slug]` are **server-rendered from PostgreSQL** through a server-only Prisma data layer. There is no mock-data fallback: if the database is unavailable, pages fail honestly instead of serving placeholder content.
> M3 adds URL-driven destination discovery and the interactive browser-local planner at `/planner`. M4 activates the real **`/concierge`** form from desktop/mobile navigation, the homepage, journey details and a populated planner. The planner CTA remains disabled when empty; a populated planner opens the form without sending its itinerary or adding personal information to the URL. The demo inquiry is saved with `RECEIVED` status for review only — no email is delivered, no booking is confirmed and no concierge response is promised.
> Reviewer-only design specimens remain separated at **`/design-foundation`** and are not part of the customer-facing homepage.

## Demo content disclosure

All destination descriptions, journey titles, summaries and the canonical journey presentation are **illustrative portfolio demo content**. No availability, pricing, reviews, real bookings, real concierge responses or creator/property endorsements are implied. The canonical dataset contains four destinations (Kyoto, Rajasthan, Amalfi Coast, Cape Town) and six journeys; journey counts are derived from database relations (`_count` in `lib/data.ts`), never stored on destination rows. The M3 planner is a browser-local demo: its canonical populated itinerary (Kyoto 2 days, Rajasthan 3 days, Amalfi Coast 2 days = `7 days · 3 destinations · Balanced`) is visual evidence only — it is not a default, saved, or bookable itinerary, and nothing is sent anywhere.

## What M4 adds (independent review pending)

- **Accessible responsive concierge:** `/concierge` has visible labels, shared client/server Zod rules, inline errors, keyboard focus management, pending/loading, success and recoverable error states. A ref plus the disabled fieldset prevents duplicate submissions while values remain intact after validation, network, server or rate-limit failures. The success copy explicitly says **“Demo inquiry saved for review.”** and repeats that no email, booking or human response is involved. A labelled, visually hidden honeypot is skipped by keyboard Tab and is never persisted.
- **Real route integration:** desktop and mobile navigation, the homepage hero/preview, journey-detail request cards and the populated planner link to `/concierge`. The empty planner CTA remains disabled. Planner state stays in versioned browser `localStorage`; no itinerary is automatically submitted and no personal information is placed in URLs.
- **Bounded inquiry API:** `POST /api/inquiries` is a dynamic Next.js App Router handler with server-only Prisma persistence into the existing `ConciergeInquiry` model (`RECEIVED`). It enforces JSON media type, a 16 KiB streamed/content-length bound, UTF-8 JSON parsing, strict field lengths, email validation and same-origin/Fetch Metadata protection. Valid saves return a generic non-cacheable `201`; malformed/invalid requests return safe `400` responses, unsupported media returns `415`, temporary store/identity failures return `503`, and unexpected failures use a generic `500`. No inquiry contents or raw IP addresses are logged.
- **Normative PostgreSQL rate limit:** **10 attempts per 15-minute epoch-aligned fixed window per normalized trusted client identifier**. Every POST attempt counts before body parsing/validation, including malformed, invalid, cross-origin and honeypot submissions; the eleventh is rejected without an inquiry insert. `Retry-After` is the ceiling of seconds remaining in the half-open window. A single atomic PostgreSQL `INSERT … ON CONFLICT` upsert is shared across instances; HMAC-SHA256 keys incorporate the normalized identity and window start. Production uses Vercel-managed identity only when `VERCEL=1`; arbitrary forwarding headers and unavailable identity/store configuration fail closed. Local/test identity is explicitly isolated. Rows are cleaned up after 24 hours, and the clock/repository are injectable for deterministic tests. See the [architecture handoff](docs/Aurel-Voyages-Design-and-Architecture-Handoff.md) for boundary behavior.
- **Security and discovery metadata:** security headers, configurable `NEXT_PUBLIC_SITE_URL`/`metadataBase`, unique route metadata, canonical URLs, Open Graph/Twitter cards, accurate JSON-LD, `sitemap.ts` and `robots.ts` are included. Reviewer-only and API routes are excluded from indexing; filtered discovery URLs remain usable, canonically point to `/destinations`, and use `noindex, follow` so facet combinations are not indexed as duplicate collections.
- **Verification and evidence:** the M4 record in [`docs/verification.md`](docs/verification.md) contains the clean-install, 128 unit-test, 20 real-PostgreSQL integration-test, production-build and 165-pass/19-skip Chromium results. Eight M4 screenshots cover desktop/mobile default, validation and success states. Four local Lighthouse laboratory runs measured Performance 99–100, LCP at most 0.92 s and CLS 0; these are not field Core Web Vitals claims. WebKit installation was attempted but unavailable because the Playwright download hosts were unreachable.

The only new application dependency is exact-pinned **`zod@4.6.7`**, required for the shared server/client validation contract. No authentication, admin dashboard, email service, Redis, additional infrastructure, video, GSAP, Lenis, Sanity, Zustand or Prisma schema/migration changes were introduced.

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
- **Public pages**: `/` (M1 design preserved, now database-backed with functional destination cards and featured-journey link), `/destinations` (editorial heading, two-column desktop / single-column mobile grid, database-derived counts — plus M3 discovery controls, below), `/destinations/[slug]` (cinematic hero, breadcrumb, editorial overview, journey cards) and `/journeys/[slug]` (cinematic hero, canonical metadata, overview, accessible gallery where approved imagery supports it, ordered day-by-day itinerary, honest concierge preview). Unknown slugs return proper branded 404s.
- Only the seven previously approved photographs are used, with responsive `next/image` sizing, loading priorities on hero imagery, preserved reduced-motion behaviour and keyboard-accessible gallery controls.
- Tests: seed-data unit integrity, PostgreSQL integration tests (`tests/integration/`), updated M1 navigation/accessibility regressions, new `public-pages` and M2 evidence Playwright specs (axe WCAG 2.2 A/AA on all public route types, bounds at 360/390/768/1024/1440px, no-JS server-rendering checks). Results are recorded in [docs/verification.md](docs/verification.md).

## What M3 added (merged; historical implementation)

- **Destination discovery on `/destinations`** (`lib/discovery.ts`, `components/discovery-filters.tsx`, `app/destinations/page.tsx`): case-insensitive search by destination name or country, Region (Asia/Europe/Africa) and Style (Culture/Coastal/Heritage/Wellness/Nature) filters combined as AND across facets (OR within a facet). URL search parameters (`q`, `region`, `style`) are the single source of truth, so direct links, reload and browser back/forward all restore the same filtered view. The results count, empty state ("Nothing matches just yet.") and **Clear filters** are honest and accessible; canonical journey counts (2/1/2/1) never change with filtering. Available Regions, Styles and each destination's styles are derived server-side from database-backed journey relationships (`getDiscoveryCatalog()` in `lib/data.ts`) — no runtime destination/styling content is duplicated into client constants. Unknown or malformed query values are ignored safely.
- **Interactive planner at `/planner`** (`lib/planner.ts`, `lib/planner-storage.ts`, `components/planner.tsx`, `app/planner/page.tsx`): add/remove/reorder stops and adjust 1–7 days per stay (max 4 destinations, max 14 total days; new stops default to 2 days and append), with keyboard-accessible **Move up**/**Move down** controls (no drag-and-drop), logical focus management after add/remove/reorder, and accessible inline explanations when an operation is rejected (nothing is ever silently clamped or mutated on rejection). The summary auto-updates total days, destination count and pace (Relaxed `T >= 3N`, Balanced `2N <= T < 3N`, Active `T < 2N`, empty `Not set`). Desktop is an editable timeline with a summary column on the right; mobile is a single-column accordion with a fixed, safe-area-aware sticky summary that never obstructs the final card. Exact required copy is used: heading **Plan your journey**, subheading **A journey shaped around you.**, empty state **Add a destination to begin.**, empty summary **0 days · 0 destinations · Not set**.
- **Versioned browser persistence:** valid changes auto-save to `localStorage` under `aurel-voyages:planner:v1` (destination IDs, ordered stops and whole-day durations only) and restore after mount — server HTML and the first client render are always the empty planner, and the initial empty state can never overwrite saved data. Saved data is validated against the database-backed catalog; malformed JSON, unknown IDs, duplicates, fractional/out-of-range days, more than 4 stops or more than 14 total days recover to an empty planner with a non-blocking message. Storage exceptions fall back to "Saved for this session only" (otherwise "Saved in this browser"). Without JavaScript, `/planner` explains that interactive planning requires JavaScript while public navigation keeps working.
- **Honest concierge CTA (historical M3 deviation, superseded by M4):** the planner's single **Request concierge** CTA was disabled when empty and otherwise linked to `/#concierge-preview`, with copy stating that inquiry submission was not available yet and that no itinerary was sent. M4 now activates the real `/concierge` route as described above. Navigation points Planner at the functional `/planner` everywhere, the homepage planner preview (`#planner-preview`, preserved) links to the real planner, and obsolete customer-facing "M3" language was removed.
- **No new dependencies, migrations or seed changes.** Planner/discovery rules are pure TypeScript (`lib/planner.ts`, `lib/discovery.ts`) exercised by unit tests; the database layer is untouched by M3.

### Dependency decisions (M2 only)

| Package | Version | Why |
|---|---|---|
| `@prisma/client`, `prisma`, `@prisma/adapter-pg` | `7.10.1` (exact) | Prisma 7's TypeScript client + WASM query compiler with the `pg` driver adapter removes the native query-engine binary from the runtime path; `prisma.config.ts` declares the datasource. Prisma 8 is a different platform line (no matching `@prisma/client` 8.x) and was not used. |
| `server-only` | `0.0.1` (exact) | Fails the build if `lib/data.ts` is ever imported from a Client Component. |
| `tsx` | `4.23.18` (dev) | Runs the TypeScript seed (`prisma db seed`). |
| `dotenv` | `17.2.3` (dev) | Loads `.env` for `prisma.config.ts` and the seed script outside Next.js. |

No GSAP, Lenis, Zustand, CMS, Cloudinary, authentication, payment or analytics dependencies were added. **M3 adds no dependencies at all** (no state library, drag-and-drop library, or additional APIs) and makes no Prisma schema, migration or seed changes.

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
npm run test:unit          # Vitest unit tests (128 tests in the M4 verification run)
TEST_DATABASE_URL=postgresql://.../aurel_test npm run test:integration   # dedicated test database only; the suite refuses the runtime DATABASE_URL and any nonempty database it did not bootstrap (ownership marker), and never drops schemas or tables (20 tests in the M4 run)
npm run build              # runs `prisma generate` first; requires DATABASE_URL + seeded DB
npm run test:e2e           # Playwright against `next start` (run `npm run build` first)
npm run test:e2e:evidence  # regenerates M1–M4 visual evidence; M4 concierge captures are in evidence/m4-*
```

**Build-time and ISR database behaviour:** public pages use `generateStaticParams` with ISR (`revalidate = 3600`), so `next build` queries PostgreSQL at build time and `DATABASE_URL` must point at a migrated, seeded database during production builds. The M3 discovery listing is rendered per-request from URL search parameters (still database-backed on the server); the `/planner` shell is prerendered with a database-backed catalog and an always-empty initial state, and planner state itself is browser-local only — it is never sent to, cached by, or derived from public page cache — an unreachable database fails the build rather than falling back to mock content. After deployment the failure modes differ by cache state: a request that cannot be served from cache (first hit, or an expired page with no cached copy) surfaces the branded error boundary (`app/error.tsx`) when the database is unreachable, while a failed hourly ISR revalidation of an already-cached page serves the stale cached page and retries in the background, so content stays available but may be outdated until a revalidation succeeds. `lib/data.ts` throws on any database failure; there is no static or mock fallback anywhere.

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

M3 set (discovery default/filtered/empty, empty and canonical 7-day planner, mobile expanded stop with sticky summary, keyboard focus, inline validation):

- `evidence/m3-desktop-destinations-default.png`, `evidence/m3-desktop-destinations-default-full.png`, `evidence/m3-desktop-destinations-filtered.png`, `evidence/m3-desktop-destinations-empty.png` — 1440×1000 (full page 1440×2356)
- `evidence/m3-desktop-planner-empty.png`, `evidence/m3-desktop-planner-canonical.png`, `evidence/m3-desktop-planner-canonical-full.png` — 1440×1000 (full page 1440×2026)
- `evidence/m3-mobile-destinations-default.png`, `evidence/m3-mobile-destinations-default-full.png`, `evidence/m3-mobile-destinations-filtered.png` — 390×844 CSS (780×1688 PNGs; full page 780×5932)
- `evidence/m3-mobile-planner-empty.png`, `evidence/m3-mobile-planner-empty-full.png`, `evidence/m3-mobile-planner-canonical.png`, `evidence/m3-mobile-planner-canonical-full.png`, `evidence/m3-mobile-planner-expanded-sticky-summary.png`, `evidence/m3-mobile-planner-final-card.png` — 390×844 CSS
- `evidence/m3-desktop-planner-keyboard-focus.png`, `evidence/m3-desktop-planner-inline-validation.png`, `evidence/m3-mobile-planner-keyboard-focus.png`, `evidence/m3-mobile-planner-inline-validation.png` — clipped control/section captures showing the visible gold focus ring and the inline duplicate-destination explanation

M4 concierge set (default, inline validation and explicit demo-saved success; desktop 1440×1000 and mobile 390×844 CSS with 2× mobile PNGs):

- `evidence/m4-desktop-concierge.png`, `evidence/m4-desktop-concierge-full.png`
- `evidence/m4-desktop-concierge-validation.png`, `evidence/m4-desktop-concierge-success.png`
- `evidence/m4-mobile-concierge.png`, `evidence/m4-mobile-concierge-full.png`
- `evidence/m4-mobile-concierge-validation.png`, `evidence/m4-mobile-concierge-success.png`

Regenerate with `npm run test:e2e:evidence` (requires a production build and seeded database). The M4-only command is `npx playwright test tests/e2e/evidence-m4.spec.ts`.

## Image and font credits

The independent reviewer completed visual/source-license review of all seven deployed JPEGs on 2026-12-31. Six photographs have reviewed Unsplash License source/license records with voluntary credits. Kyoto has a reviewed CC BY-SA 4.0 source record with Basile Morin’s required attribution, change notice and share-alike terms. Full source URLs, creators, locations, review dates, modifications and review status are in [docs/image-attributions.md](docs/image-attributions.md) and surfaced in the footer. Local derivative checks do not claim byte-for-byte upstream download verification:

- Sebastian Leonhardt (@icarium_imagery) — Amalfi hero (wide and portrait crops)
- Khachik Simonian (@khachiksimonian) — Amalfi Coast / Positano at sunset
- Basile Morin — Yasaka Pagoda (Hokan-ji), Higashiyama-ku, Kyoto; CC BY-SA 4.0, adapted image with attribution/share-alike notice
- Josephine Thomas (@jouzfine) — Jaisalmer Fort, Rajasthan
- Luqman Hariz (@luqlife) — Hawa Mahal, Rajasthan
- xandro Vandewalle (@xandrovandewalle) — Table Mountain, Cape Town

The attached AI-generated concept mockups are **not deployed** as destination photography. Cormorant Garamond and Inter are distributed under SIL OFL 1.1; see `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt` for the complete applicable license and original notices. The completed JPEG review is separate from the font records’ existing independent-review status.

## Known gaps / deferred to M5

- **M4 is implemented but not independently reviewed or merged.** The exact candidate SHAs, changed-file manifest and review evidence belong in its PR; no deployment or GitHub Actions run was triggered for M4.
- **M5:** CI workflows, deployment configuration, WebKit/Firefox browser matrix and release audit.
- No hero video playback: no independently approved licensed video asset was available; the static poster is used. See `docs/video-assets.md`.
- Browser verification is **Chromium-only**. A WebKit mobile smoke was attempted, but the WebKit 27.2 binary could not be downloaded because both Playwright hosts were unreachable; no WebKit result is claimed. Lighthouse results are local laboratory measurements, not field Core Web Vitals. Automated axe/keyboard checks do not replace a manual accessibility audit.
