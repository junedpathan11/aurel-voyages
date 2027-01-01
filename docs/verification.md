# Aurel Voyages — M2 verification record (data layer and public pages)

**Date:** 2026-12-31 (UTC)<br>
**Scope:** M2 implementation candidate on branch `arena/bbb2f464-aurel-voyages`, based on verified main `25c5cc9a44b1833d2fa68fa4863351d0126a291c` (M1 merged via PR #1). This is an implementation report, not independent review or merge approval. The M1 record follows below and is preserved verbatim as the historical record.

## M2 correction record — independent review findings M2-01…M2-05 (2026-12-31)

The candidate at `8ebff90` received independent review (STOP, findings M2-01…M2-05). One scoped correction commit on the same branch (`arena/bbb2f464-aurel-voyages`, PR #2) addresses them. The original M2 record below is preserved unchanged as the historical record of the pre-correction candidate; where its counts or descriptions differ from this section (23 unit tests, `DATABASE_URL`-based integration suite, above-fold-only evidence), this section supersedes it. Approved acceptance criteria and canonical content (4 destinations, 6 journeys, 31 itinerary items, featured metadata `7 days · 6 nights · Private villa · Small group`, seven approved photographs) are unchanged.

**M2-01 — reproducible Prisma setup.** `db:seed`, `db:setup` and `db:reset` now run `prisma generate` before importing any seed module, so a fresh checkout (no `generated/prisma`) seeds successfully — simulated locally by deleting `generated/` and running `npm run db:seed` against a fresh database (`Seeded 4 destinations, 6 journeys and 31 itinerary items`, client regenerated). **Blocker (unchanged, stated plainly): genuine `prisma migrate deploy` has NOT been executed in this sandbox and is not claimed as passed** — the Prisma CLI cannot download its native schema-engine (`binaries.prisma.sh` is unreachable; attempt failed with `request to https://binaries.prisma.sh/.../schema-engine.sha256 failed, reason: Client network socket disconnected before secure TLS connection was established`). A dummy engine binary was never used as verification. Independent local verification in a normal environment:

```bash
cp .env.example .env        # set DATABASE_URL to a fresh PostgreSQL database
npm ci
npm run db:setup            # prisma generate && prisma migrate deploy && prisma db seed
npx prisma migrate status   # expect 20261231120000_init applied, no pending migrations
npm run db:setup            # repeat: idempotent, still clean
TEST_DATABASE_URL=postgresql://.../aurel_test npm run test:integration
```

In this sandbox the committed migration SQL was applied with `psql` to fresh PostgreSQL 16 databases instead and functionally verified (constraints, indexes, generated-client queries); migration history/schema compatibility under the real CLI remains for the independent run above.

**M2-02 — seed safety.** The normal seed (`prisma/seed-data.ts` via `prisma/seed.ts`) never deletes rows: it upserts canonical data and verifies exact counts inside the **same transaction**, so unexpected data fails the seed with a full rollback (verified locally: with a rogue destination inserted and a canonical title altered, `db:seed` exited 1 with the title unchanged and the rogue row retained — no partial commit, no pruning). Destructive reset is a separate explicit command (`npm run db:reset -- --confirm`, or `ALLOW_DB_RESET=1`; without confirmation it deletes nothing — both verified). Integration tests now require an explicit dedicated `TEST_DATABASE_URL` naming a `*-test*` database different from the runtime `DATABASE_URL` (guard verified: pointing it at the runtime database is refused and leaves runtime data untouched; omitting it skips the suite). The rewritten suite bootstraps its own schema from the committed migration in the test database and covers canonical counts, derived 2/1/2/1 counts, canonical slugs/titles/durations, featured metadata, repeat-seed idempotency, unexpected-data rollback without pruning, FK/unique/CHECK rejection, ordered itinerary days, and empty schema-only inquiry tables.

**M2-03 — accessibility.** (a) Journey-card focus: the stretched link no longer carries `overflow-hidden` (image wrapper is clipped instead), so the 2px gold focus ring renders fully outside the card edge. New `tests/e2e/keyboard.spec.ts` uses **real Tab traversal** to prove destination cards (listing + homepage) and journey cards are each exactly one keyboard stop in DOM order, captures computed outline geometry (2px, unclipped by viewport or ancestors) at first focus, and activates cards with Enter. (b) Detail-hero contrast: the detail-only scrim (flat wash + top gradient + bottom gradient + content band in `components/page-hero.tsx`; homepage hero untouched) was strengthened until **rendered** measurement passes WCAG AA on all ten canonical detail pages at 1440×1000 and 390×844 — wordmark, primary links, breadcrumbs, eyebrow, H1, lead and metadata, using the same full-box-minimum-over-photographed-pixels method as the M1 contrast test with alpha-composited effective foregrounds. Weakest measured region: **5.65:1** (Rajasthan destination eyebrow, desktop) and **7.40:1** (mobile); thresholds 4.5:1 small text / 3.0:1 large. Codified as a permanent e2e regression. (c) Cross-page mobile navigation: the non-modal `<details>` disclosure is regression-tested starting from detail pages (JS and no-JS) reaching `/destinations` and the `/#planner-preview` / `/#concierge-preview` homepage anchors, with Escape/toggle/focus-transfer behavior preserved. (d) Gallery: real-Tab order (Previous → Next → thumbnails, each once), visible focus, Enter/Space activation keeping focus on the control, arrow-key movement, and `aria-current` updates are covered in the keyboard spec and the pre-existing gallery test.

**M2-04 — architecture/docs.** ISR (`revalidate = 3600` + `generateStaticParams`) is retained. Build-time DB failure (build fails; no fallback content), uncached-render DB failure (branded error boundary), and failed ISR revalidation of a cached page (stale page served while revalidation retries) are now documented distinctly in the README. The handoff status header gained an M2 review-correction supplement; historical records and acceptance criteria were not rewritten.

**M2-05 — content and polish.** All displayed journey totals are derived from database relationships (`_count` journey counts): homepage collection heading, `/destinations` metadata and visible heading. Customer-facing copy no longer describes the implementation (featured-journey overview and destination-page sentence rewritten; a unit regression test forbids implementation vocabulary in canonical customer copy). Unsupported gallery captions were corrected (“Positano at sunset” — the removed “from the villa terrace” vantage claim does not appear in the photographs). Complete desktop/mobile detail evidence was regenerated: full-page destination and journey pages (journey cards, gallery, itinerary timeline), visible-focus captures for a journey card and gallery controls, and the open mobile menu on a detail page (table below).

### Correction check results (actual)

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test:unit` | **5 files passed; 24/24 tests passed** (includes customer-copy regression) |
| `npm run test:integration` (dedicated `TEST_DATABASE_URL`) | **1 file passed; 8/8 tests passed** (8 skipped without `TEST_DATABASE_URL`; runtime-database target refused by guard) |
| Fresh-checkout seed simulation | `generated/` deleted → `db:seed` regenerated client and seeded 4/6/31 on a fresh database |
| Seed rollback / reset probes | Rogue-data seed: exit 1, rollback, no pruning. `db:reset` without `--confirm`: no deletion. With `--confirm`: canonical 4/6/31 restored |
| `npm run build` | Passed; 16/16 static pages generated (only the known `metadataBase` warning) |
| `npx playwright test` (full suite, production server) | **80 tests discovered: 61 passed, 19 intentionally skipped (project gates), 0 failed** (2.6m). Includes new `keyboard.spec.ts` (desktop 4 passed/2 skipped, mobile 6 passed), detail-hero contrast regression on all 10 routes in both projects, and regenerated evidence. M1 regressions (navigation, contrast, axe, bounds) pass unchanged |

### Correction evidence additions

| File | Pixel dimensions | Shows |
|---|---:|---|
| `evidence/desktop-destination-amalfi-coast-full.png` | 1440×2603 | Full Amalfi destination page incl. journey cards |
| `evidence/desktop-journey-amalfi-at-your-own-pace-full.png` | 1440×4395 | Full featured journey page incl. gallery + itinerary |
| `evidence/mobile-destination-amalfi-coast-full.png` | 780×6374 | Mobile destination page (390 CSS px) |
| `evidence/mobile-journey-amalfi-at-your-own-pace-full.png` | 780×10094 | Mobile journey page |
| `evidence/desktop-journey-card-focus.png` / `evidence/mobile-journey-card-focus.png` | 608×633 / 780×1062 | Unclipped Tab focus ring on a journey card |
| `evidence/desktop-journey-gallery-focus.png` / `evidence/mobile-journey-gallery-focus.png` | 868×767 / 780×994 | Tab focus on gallery Next control |
| `evidence/mobile-detail-menu-open.png` | 780×1688 | Non-modal disclosure open on the Kyoto detail page |

Remaining limitation: genuine `prisma migrate deploy` (and `migrate status` repeat-run) still requires the independent normal-environment run listed under M2-01 above; everything else in M2-01…M2-05 is verified locally as recorded here. Browser verification remains Chromium-only and does not replace a manual accessibility audit.

### Correction round 2 — focused re-review fixes (M2-02, M2-03)

A second independent review (STOP) required focused corrections on top of `b4fb917`. Migration evidence from that review is recorded separately below; it supersedes the sandbox-only migration limitation above for the migration itself.

**M2-02 — database safety.** The integration bootstrap no longer drops any schema (`DROP SCHEMA public CASCADE` removed entirely). It now classifies the dedicated test database by its user relations (`tests/integration/test-database.ts`): **empty** → apply the committed migration, write an ownership-marker table, seed; **owned** (exactly the canonical tables plus the marker — provably bootstrapped from empty by a previous run) → clear only suite-owned rows and reseed, with no DDL drops; **foreign** (anything else) → refuse and touch nothing. Proven live: against the pre-existing test database from round 1 (canonical tables, no marker) bootstrap refused with the objects listed and left data intact; a sentinel-table integration test proves the same within the suite (sentinel row and canonical counts survive a refused bootstrap). Runtime configuration is now loaded consistently (`dotenv/config` in the suite, as in seed/reset), and TEST-vs-runtime identity uses normalized comparison — default port 5432 applied, `postgres:`/`postgresql:` unified, host case-insensitive, credentials/query ignored — with 16 new unit tests (40 unit tests total). The optional reset command is retained but is now **atomic**: `resetCanonicalData` performs deletion, re-seeding and integrity verification in one transaction (`prisma/reset.ts` is a thin confirmation-gated wrapper). Rollback proven by an integration test that injects a failure into the first Journey upsert after deletes have executed: rogue rows and a mutated canonical title are exactly as before the attempted reset. CLI refusal without confirmation and confirmed reset both verified.

**M2-03 — complete contrast regression.** The detail-hero contrast test no longer truncates desktop primary links (`.slice(0, 2)` removed): in the desktop project it asserts and measures all three links by label — Destinations, Planner, Concierge. Foregrounds are each element's **own computed rendered color**, converted with the CSS Color 4 oklab→sRGB algorithm where Tailwind serializes alpha colors as oklab (no token approximations, no inherited ancestor colors): breadcrumb links, the current-page label and separators are measured individually, as are eyebrow, heading, lead and metadata. The visible mobile navigation icon bars (painted `bg-current`, so the bar's computed `backgroundColor` is the rendered foreground) are measured over the photographed background at the 3:1 non-text threshold in the mobile project. All ten canonical detail routes pass at both project viewports (1440×1000 and 390×844); no design change was required by any measurement.

**Documentation.** README's outdated seed-pruning claim corrected (seed never deletes; unexpected data fails and rolls back), reset atomicity and bootstrap refusal documented, and the `lib/data.ts` comment corrected to describe the three ISR database-failure behaviours accurately. No visual/design changes were made in this round, so no evidence was regenerated.

### Round-2 check results (actual)

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run lint` | Passed |
| `npm run test:unit` | **6 files passed; 40/40 tests passed** (16 new guard/normalization/classification tests) |
| `npm run test:integration` (dedicated `TEST_DATABASE_URL`) | **11/11 passed** on a fresh empty database and again on the consecutive owned-reuse run (incl. foreign-database refusal, atomic reset success, sabotaged-reset rollback); 11 skipped without `TEST_DATABASE_URL` |
| Pre-existing-database refusal probe | Bootstrap against a canonical-but-unowned database refused with objects listed; data untouched |
| `npm run db:reset` (CLI) | Refuses without confirmation; with `--confirm` completes (4/6/31) via the single-transaction reset |
| `npm run build` | Passed; 16/16 static pages (known `metadataBase` warning only) |
| `npx playwright test --grep-invert evidence` | **72 test slots: 57 passed, 15 skipped (project gates), 0 failed** (evidence specs excluded — no visual changes this round, evidence files untouched). Contrast spec alone: 4/4 across both projects |

## Independent reviewer evidence — migration verification (separate record, 2026-12-31)

Recorded separately from the implementation agent's sandbox results, as reported by the independent reviewer using Node.js 22.22.3, PostgreSQL 16.2 and the genuine, checksum-verified Prisma schema-engine:

- **Migration deployment passed** (`prisma migrate deploy`).
- **Migration history** contains one successfully completed migration (`20261231120000_init`).
- **Repeat deployment** reported no pending migrations.
- **Migration status** reported an up-to-date database.
- **Migration diff** reported no difference detected (schema and migration history agree).
- **Seed executed twice** via the committed seed script, final counts **4/6/31**.

Caveat recorded faithfully: the complete `db:setup` invocation encountered a sandbox-specific `tsx` IPC restriction during its seed subprocess in the reviewer's environment, so the full `db:setup` command is **not** recorded as passing there. The same seed script passed in that environment via `node --import tsx prisma/seed.ts`. The database migration itself is independently verified by the results above. (In this implementation sandbox, `db:seed`/`db:reset` through `tsx` ran successfully throughout; the sandbox limitation that remains here is only the schema-engine download, now moot given this independent verification.)

## Environment

| Item | Version / command |
|---|---|
| Node.js | `v22.22.3` |
| npm | `10.9.8` |
| Next.js / React / React DOM | `15.5.31` / `19.3.1` / `19.3.1` |
| Prisma / @prisma/client / @prisma/adapter-pg | `7.10.1` (exact pins; `prisma.config.ts` + `pg` driver adapter, WASM query compiler — no native query-engine binary at runtime) |
| tsx / dotenv / server-only | `4.23.18` / `17.2.3` / `0.0.1` |
| PostgreSQL | `16.2` isolated local cluster (sandbox-bundled binaries under `/tmp`; not a repository dependency) |
| Chromium | `158.0.8127.0` via a locally extracted `@sparticuz/chromium` binary under `/tmp` with its bundled AL2023 libraries (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, `PLAYWRIGHT_CHROMIUM_LIB_PATH`); same approach and version as the M1 checks. Not a repository dependency. |

**Sandbox network limitation (affects how migrations were exercised):** this sandbox can only reach allowlisted hosts (GitHub, npm, PyPI), so `binaries.prisma.sh` is unreachable and the Prisma CLI cannot download its native schema-engine binary. Consequences, recorded honestly:

- `prisma generate` and `prisma db seed` were executed successfully; the CLI's engine-presence check was satisfied with `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true`, which neither command executes (generation uses the bundled WASM query compiler; seeding spawns `tsx prisma/seed.ts`). In a normal environment no such variable is needed.
- `prisma migrate deploy` / `migrate diff` were **not** executed in the sandbox because they do execute the native schema-engine. Instead the committed migration SQL (`prisma/migrations/20261231120000_init/migration.sql`, authored in Prisma DDL style) was applied directly with `psql -v ON_ERROR_STOP=1` to a fresh database. The normal-environment path remains `npm run db:setup` (`prisma migrate deploy && prisma db seed`). The migration is therefore verified functionally (applies cleanly, constraints enforced, generated client queries succeed against it) but was not machine-generated by `migrate diff` in this sandbox.

## Final local checks (actual results)

| Check | Actual result |
|---|---|
| Clean lockfile install | `npm ci --no-audit --no-fund` passed; **515 packages**, exit 0 |
| `npm run typecheck` | Passed; `tsc --noEmit` (generated client present under `generated/prisma`, gitignored) |
| `npm run lint` | Passed; `eslint .` |
| `npm run test` (Vitest unit) | **5 test files passed; 23/23 tests passed** (includes new seed-data integrity suite) |
| `npm run test:integration` without `DATABASE_URL` | 10 tests explicitly skipped (documented `describe.skip` guard) |
| `npm run test:integration` with seeded `DATABASE_URL` | **1 file passed; 10/10 tests passed** (exact counts, derived 2/1/2/1 counts, FK + unique-slug rejection probes, itinerary order, featured metadata, null-for-unknown-slug, empty schema-only inquiry tables) |
| Fresh-database migration + seed | Migration applied to a new empty database; seed run **twice**: both runs report `Seeded 4 destinations, 6 journeys and 31 itinerary items`; final counts `(4, 6, 31, 0, 0)` for Destination/Journey/ItineraryItem/ConciergeInquiry/InquiryRateLimit — idempotent, no duplicates |
| Derived counts (SQL) | kyoto 2, rajasthan 1, amalfi-coast 2, cape-town 1 |
| Itinerary integrity (SQL) | Every journey has items `1..durationDays` (4/4, 6/6, 5/5, 7/7, 4/4, 5/5) |
| Constraint probes (SQL) | Orphan journey → foreign-key violation; duplicate destination slug → unique violation; duplicate `(journeyId, dayNumber)` → unique violation; `durationDays = 0` → check violation. All rejected as expected. Indexes present for slugs, FK columns, style/featured/region/sortOrder and inquiry lookups (18 indexes incl. PKs). |
| `npm run build` | Passed. SSG/ISR routes: `/`, `/destinations`, `/destinations/[kyoto|rajasthan|amalfi-coast|cape-town]`, `/journeys/[6 slugs]`, `revalidate = 3600`; build warns once that `metadataBase` is unset (social images fall back to `http://localhost:3000`; real `metadataBase` is M4 SEO scope) |
| `npx playwright test` (full suite, production server) | **66 tests discovered: 49 passed, 17 intentionally skipped (project-specific desktop/mobile scenarios), 0 failed** (1.9m) |

The 17 Playwright skips are the established project filters (desktop-only scenarios skip under the mobile project and vice versa); each skipped scenario runs in its intended project. No GitHub Actions workflow was run.

## Route and behaviour coverage

- All canonical routes return 200 by direct navigation/reload: `/`, `/destinations`, all four `/destinations/[slug]`, all six `/journeys/[slug]`. Unknown destination/journey slugs and unknown paths return **404** with the branded not-found page.
- Server-rendered HTML contains headings, cards, counts and itinerary content; a JavaScript-disabled context renders the listing and journey itinerary. Titles: home default title, `Destinations — Aurel Voyages`, `Kyoto — Aurel Voyages`, `Amalfi, at your own pace — Aurel Voyages`, plus meta descriptions.
- Database-derived counts asserted in browser tests (homepage + listing): Kyoto/Rajasthan/Amalfi/Cape Town = 2/1/2/1; featured journey shows the exact `7 days · 6 nights · Private villa · Small group` on homepage, destination page and journey page.
- Navigation: M1 mobile disclosure suite updated for M2 links (Destinations → `/destinations`; Planner/Concierge → `/#planner-preview`, `/#concierge-preview`) — Escape, summary toggle, outside dismissal, focus preservation, breakpoint release, anchor focus transfer, and the no-JS normal-flow fallback (including at 600/767px widths and after keyboard focus moves to the footer credits) all pass.
- Accessibility: axe WCAG 2.0/2.1/2.2 A/AA reports **zero violations** on `/`, `/destinations`, Amalfi + Rajasthan destination details, featured + Kyoto journey details, and the mobile menu open state. (An initial `label-content-name-mismatch` violation on destination-card links — `aria-label` excluding visible text — was found by these checks and fixed by removing the `aria-label` so names come from visible content, per WCAG 2.5.3.) Reduced-motion, finite hero drift, focus indicators and rendered-contrast checks from M1 continue to pass.
- Responsive bounds: no horizontal overflow and no clipped controls at 360, 390, 768, 1024 and 1440px on homepage, listing and detail routes; listing grid is two-column on desktop and single-column on mobile (asserted via card geometry).
- Gallery: featured journey (two approved images) — Previous/Next buttons, arrow keys and thumbnails operate by keyboard, counter announces `1 of 2`/`2 of 2`, no autoplay. Single-image journeys render a captioned figure without controls.
- Honest-scope assertions: no search/filter controls on `/destinations`; no form on journey pages; concierge sections state requests arrive in M4; no `/planner` or `/concierge` hrefs anywhere on the homepage.

## Regenerated M2 evidence

Captured by `tests/e2e/evidence-m2.spec.ts` at 1440×1000 (desktop, scale 1) and 390×844 (mobile, scale 2 → 780×1688 PNGs). The M1 evidence files were also regenerated by the M1 visual spec and remain in place.

| File | Pixel dimensions | Page |
|---|---:|---|
| `evidence/desktop-home.png` | 1440×1000 | Homepage hero |
| `evidence/desktop-destinations.png` | 1440×1000 | Destination listing |
| `evidence/desktop-destination-amalfi-coast.png` | 1440×1000 | Amalfi Coast destination detail |
| `evidence/desktop-journey-amalfi-at-your-own-pace.png` | 1440×1000 | Featured journey detail |
| `evidence/mobile-home.png` | 780×1688 | Homepage hero (390×844 CSS) |
| `evidence/mobile-destinations.png` | 780×1688 | Destination listing |
| `evidence/mobile-destination-amalfi-coast.png` | 780×1688 | Amalfi Coast destination detail |
| `evidence/mobile-journey-amalfi-at-your-own-pace.png` | 780×1688 | Featured journey detail |

## M2 limitations and review notes

- `prisma migrate deploy` was not executed in this sandbox (native engine download unreachable; see above). Reviewers in a normal environment should run `npm run db:setup` against a fresh database and confirm Prisma records the `20261231120000_init` migration without drift errors. Hand-authored `CHECK` constraints are documented in the migration SQL; Prisma 7 schema cannot express them natively.
- Production builds require a reachable, migrated, seeded `DATABASE_URL` (SSG prerendering + ISR `revalidate = 3600`). This is documented in the README. Without it the build fails rather than falling back to static mock content.
- `metadataBase` is unset (M4 SEO scope); Open Graph images resolve against the `http://localhost:3000` fallback with a build warning.
- The handoff's sticky mobile “Request this journey” bar is deferred to M4 together with the real concierge form; M2 renders an honest, non-submitting concierge preview section instead.
- Search/Region/Style filtering (M3) and planner (M3) are intentionally absent; no nonfunctional controls were introduced.
- Browser verification is Chromium-only; automated axe/keyboard/no-JS checks do not replace an independent manual accessibility audit.

---

# Aurel Voyages — M1 verification record (historical record, preserved verbatim below)

**Review date:** 2026-12-31 (UTC)<br>
**Scope:** M1 correction package only. This is an implementation report, not independent design, licensing, or merge approval.<br>
**Review status:** the independent reviewer approved the M1 visual direction and canonical content foundation and completed the visual/source-license review of all seven deployed JPEGs, including Basile Morin’s Wikimedia Commons Kyoto photograph. Final review of this correction candidate remains pending; the package is intentionally **not merged**.

## Environment and reproducibility

| Item | Version / command |
|---|---|
| Node.js | `v22.22.3` |
| npm | `10.9.8` |
| Supported runtime | `>=22.12.0 <23`; `.nvmrc` selects `22.12.0` |
| Vitest runtime requirement | `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` |
| Next.js | `15.5.31` |
| React / React DOM | `19.3.1` |
| Motion | `15.1.0` |
| TypeScript | `5.9.3` |
| Vitest | `5.1.2` |
| Playwright | `1.66.1` |
| Chromium used for browser checks | `158.0.8127.0` |
| axe-core Playwright integration | `4.14.1` |
| Tailwind CSS | `4.3.5` |

`package.json` and the lockfile root record the Node engine range. The range starts at Vitest 5.1.2’s Node 22.12 minimum; no dependency versions were changed for this correction. A final clean `npm ci --no-audit --no-fund` completed successfully with **370 packages installed**. npm reported only the deprecation warning for the pinned `eslint@9.39.2`.

The sandbox could not download Playwright’s browser from its CDN. Browser checks used the local Chromium binary and bundled libraries through:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/tmp/chromium \
PLAYWRIGHT_CHROMIUM_LIB_PATH=/tmp/al2023/lib:/tmp \
npm run test:e2e
```

Those variables are optional with a normal Playwright Chromium installation. The local browser was installed only under `/tmp`; it did not add a repository dependency. No GitHub Actions workflow was run.

## Final local checks

| Check | Actual result |
|---|---|
| Clean lockfile install | `npm ci --no-audit --no-fund` passed; **370 packages** |
| `npm run typecheck` | Passed; `tsc --noEmit` |
| `npm run lint` | Passed; `eslint .` |
| `npm run test` | **4 test files passed; 17/17 tests passed** |
| `npm run build` | Passed; Next.js compiled and statically generated `/`, `/_not-found`, and `/design-foundation` |
| `npm run test:e2e` with sandbox Chromium | **38 tests discovered: 23 passed, 15 intentionally skipped project-specific scenarios, 0 failed** (58.1s) |
| Scoped navigation regressions | **16 tests discovered: 9 passed, 7 intentionally skipped project-specific scenarios, 0 failed** (14.1s) |

The 15 Playwright skips are project-specific filters: desktop-only scenarios skip in the mobile project and mobile-only scenarios skip in the desktop project. They are not failed or silently omitted coverage. The relevant scenario runs in its intended project. The new rendered-contrast, footer-credit and navigation scenarios run in their intended projects.

### Browser coverage

- Axe WCAG 2.0/2.1/2.2 A and AA tags on the homepage with the mobile menu closed, and on mobile with the menu open. Automated axe results were empty; this is not a claim of a complete manual WCAG audit.
- Native non-modal disclosure behavior: focus remains on the summary when opened, Tab and Shift+Tab follow normal order, and outside focus or pointer interaction closes the fixed drawer. Outside-focus dismissal preserves the newly focused element, including Tab from the last mobile navigation link to the hero CTA; Escape and summary dismissal restore the visible toggle, anchor selection transfers focus, and mobile-to-desktop resize releases focus to visible desktop navigation.
- No dialog/modal semantics are applied to the JS drawer. Actual JavaScript-disabled navigation to `#destinations`, `#planner-preview`, and `#concierge-preview` verifies target focus, normal-flow/static panel geometry, and unobstructed hit-tests. A dedicated no-JS regression moves keyboard focus from the destination to the footer credits summary and its expanded link, checks those subsequent controls, then rechecks the destination after focus has moved away.
- Rendered-pixel contrast checks for the small champagne label and ivory/80 metadata over all four destination photographs in both desktop and mobile projects. The test hides text only in the test browser, samples the actual image/scrim background, and requires at least **4.5:1** contrast; it does not rely on source metadata or axe alone.
- Reduced-motion behavior, finite 4800ms hero drift, visible light-header focus indicators, and readable focusable content during reveals.
- Desktop and mobile hero `currentSrc`, successful image loading, eager/high-priority attributes, exactly one hero image request per page load, and actual element/document bounds.
- Full-viewport hero geometry and a bottom-edge drawer hit-test proving that the drawer is not clipped by the hero.
- Honest static-preview links and content, with no M2 routes or unrelated specimen CTAs.
- Opened footer credit disclosure in both viewports verifies seven reviewed entries, the absence of candidate-pending labels, Basile Morin/CC BY-SA 4.0 attribution, the `https://creativecommons.org/licenses/by-sa/4.0/` license link, the change notice, and the adapted-image share-alike terms.
- Desktop evidence at **1440×1000 CSS pixels** and mobile evidence at **390×844 CSS pixels** (mobile PNGs are 780×1688 because device scale factor is 2).

## Image and font provenance checks

The independent reviewer visually matched all seven committed JPEGs to their original photographs and completed the source/license review on 2026-12-31. The implementation agent’s metadata and local-derivative checks are recorded separately. **No byte-for-byte upstream download verification is claimed.** Search metadata and pixel comparisons alone are not provenance proof.

| Deployed file | SHA-256 |
|---|---|
| `public/images/amalfi-hero-wide.jpg` | `5433c049b2a6e05001f049cb1e3c779509aed5e720dc5770356b272b749a0c9b` |
| `public/images/amalfi-hero-portrait.jpg` | `a6bf4f87c20e3c1df962039ed1daea65d252b532684b8bcb190f1f1f11a40f1a` |
| `public/images/amalfi-sunset.jpg` | `97acb0f3eec34bfcd49a810cf4a182a7d33f181aa6fdf1d6763b7677699438e6` |
| `public/images/kyoto-pagoda.jpg` | `21c78817ceec96be7f9d330974004343b1aca78561f00a5e6ebb1f5ccf34acb2` |
| `public/images/rajasthan-jaisalmer.jpg` | `46ffbd537f463da0f7d4332b4e7f74f1e035ab9b81ddd988dab8924be5931ca2` |
| `public/images/rajasthan-hawa-mahal.jpg` | `f26909372b1badb65ab037493882e9f14d432a907bc67abc896704c6abf8600f` |
| `public/images/cape-town-table-mountain.jpg` | `4c74a05086d052255592e207a611a6a6e4a6e6dbc672e885eff1363179168eeb` |

- The earlier flagged Amalfi portrait was replaced. The wide and centered portrait derivatives were reproduced from recorded local source candidates using the documented crop/resize operations. Those comparisons verify local derivative lineage only; they do not prove that an upstream URL supplied the bytes. A separate watermarked Dreamstime candidate in the ignored local `image-search/` review directory was inspected and excluded; it is not deployed.
- Kyoto uses the Yasaka Pagoda derivative by **Basile Morin**, with the Wikimedia Commons source URL and an explicit **CC BY-SA 4.0** record. The source record was checked from the Wikimedia metadata extract and the GitHub repository README at commit `0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b`. The recorded local 1200×1200 WebP derivative has SHA-256 `cf0f8bfc30cdf121c1414240a9a7025518aed6ba50bb96668ea9979f6b7552ef`; the deployed 1000×1000 JPEG retains the required credit, change notice and share-alike terms. The adapted image remains **CC BY-SA 4.0**.
- Required Kyoto attribution: “Photo: Basile Morin / CC BY-SA 4.0 / Wikimedia Commons. Cropped, resized and converted; adapted image distributed under CC BY-SA 4.0.” The license link is `https://creativecommons.org/licenses/by-sa/4.0/`.
- Complete SIL OFL 1.1 texts and original copyright notices are present at `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt`; machine-readable font records are in `lib/font-manifest.ts`. The completed JPEG review is separate from the font records’ existing `pending-independent-review` status.

## Regenerated evidence

The visual tests regenerated the captures after the final layout, scrim, navigation, and credit corrections. Affected collection and full-page captures are updated; pixel-identical captures remain unchanged in Git.

| File | Pixel dimensions | Purpose |
|---|---:|---|
| `evidence/desktop-hero.png` | 1440×1000 | Desktop cinematic hero |
| `evidence/desktop-collection.png` | 1440×1000 | Asymmetric destination collection with reviewed scrims |
| `evidence/desktop-full.png` | 1440×4747 | Full desktop page |
| `evidence/mobile-hero.png` | 780×1688 | Mobile hero at 2× scale |
| `evidence/mobile-collection.png` | 780×1688 | Mobile collection at 2× scale |
| `evidence/mobile-menu.png` | 780×1688 | Full-height mobile drawer at 2× scale |
| `evidence/mobile-full.png` | 780×10328 | Full mobile page at 2× scale |

## Limitations and review boundary

- Browser verification is **Chromium-only**. WebKit and Firefox remain for the later release-testing milestone.
- Automated axe checks and the scripted keyboard/no-JS/contrast/reduced-motion checks do not replace an independent manual accessibility review.
- Final correction-candidate review remains pending. The completed M1 visual/content and seven-JPEG review is not represented as a merge approval, and the separate font-review status remains recorded.
- No production video playback, M2–M5 routes, database, planner, concierge API, CI workflow, or deployment configuration was added. No discretionary GitHub Actions run was triggered.
