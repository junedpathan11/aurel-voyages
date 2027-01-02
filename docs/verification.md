# Aurel Voyages — verification records (M4-01 follow-up current; original M4 and M3/M2/M1 records preserved below)

**Date:** 2027-01-01 (UTC)<br>
**Scope:** M4 implementation candidate on pinned branch `arena/a904818b-aurel-voyages`, based on verified main `b8dbf5764f5a3a2a77858f7f3a34b8f7c7d9628f` (M3 merged via PR #3). M1, M2 and M3 are independently approved and merged. M4 is an implementation report for independent review, not a merge approval, deployment or claim of field performance. The M3 correction record and the original M3/M2/M1 verification records below are preserved as historical records; their candidate-only status statements are superseded only by this current-status header and the merged-status notes in the README/handoff, not rewritten.

---

## M4 correction record — independent review findings M4-01…M4-04 (2027-01-01)

**Baseline:** original M4 head `899d743fb5f2ed37cfd25be51f6c5816af269fb5`. **Branch:** `arena/a904818b-aurel-voyages`. **PR:** #4. The original scoped correction starts from that exact head; its correction commit SHA, complete changed-file manifest, saved PR body and open/unmerged state are recorded in PR #4 after delivery. The M4-01 follow-up below starts from exact head `827a04ce8fe417954ccc1e9373c477350b9086a5` and has its own delivery record in PR #4. The original M4 implementation and all historical M1–M4 verification records below are preserved. These corrections do not change approved design, photography, database schema/migrations, planner behavior or M1–M3 functionality. No public deployment, discretionary GitHub Actions, merge or M5 implementation was performed.

### Correction decisions and regressions

- **M4-01 — dedicated E2E lifecycle.** `E2E_DATABASE_URL` is required explicitly and must differ from `DATABASE_URL` and `TEST_DATABASE_URL` under normalized host/effective-port/database identity. Missing configuration, runtime targets, protocol/credential/default-port/query/loopback-alias-disguised equivalents, non-test names, foreign databases and unowned databases are refused before browser writes. The E2E build and Playwright server wrappers pass the isolated URL to Prisma/Next.js; `prisma.config.ts` selects that explicit URL for an isolated run instead of inheriting a runtime `.env` URL. `reuseExistingServer` is false and the server binds to `127.0.0.1:3000`. Local/test identity also refuses non-loopback request URL/Host pairs and can never be enabled on Vercel. Empty dedicated E2E databases are bootstrapped from the committed migration and seeded; owned databases are inspected without row reset. Teardown registers exact synthetic inquiry emails and identities, deletes only those rows and their derived HMAC rate-limit rows, preserves unrecognized rows, and never drops schemas. A controlled probe deleted a registered row, preserved an unregistered sentinel, returned an explicit cleanup error, and finished with zero synthetic rows after removing only the probe's own sentinel.
- **M4-02 — committed form recovery and no-JS safety.** Focus is scheduled only after React commits the server errors and pending clears; a frame recheck refuses to focus a disabled control or disabled fieldset. Held-400 desktop/mobile regressions assert first-invalid-field focus, enabled state, `aria-invalid`, `aria-describedby`, visible error text, an unobstructed hit target and preservation of name, email, interest, message and honeypot values. The SSR form has no native API action/method, starts with a disabled fieldset, and renders the JavaScript-required notice before controls. No-JS tests prove no POST and working public navigation. Axe runs with cumulative `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a` and `wcag22aa` tags.
- **M4-03 — secret and response-time clock.** Missing, short, repeated-character and documented placeholder secrets fail closed, including explicit weak E2E secrets before startup. `.env.example` now has an empty `RATE_LIMIT_SECRET` placeholder and a Node crypto generation instruction. Vercel trusted identity remains the production default only with `VERCEL=1`; local/test identity is explicitly gated, loopback-bound and refused on Vercel. `Retry-After` is calculated from the injected clock at response time while retaining the original consumed fixed-window end, including delayed-repository and exact boundary regressions. The **10 attempts / 15 minutes** policy, atomic PostgreSQL upsert, window/identity HMAC keys, 24-hour cleanup and fail-closed behavior are unchanged. A 20-request browser regression produced exactly **10 HTTP 201 / 10 HTTP 429** responses with positive retry timing; the integration regression additionally verified **10 inquiry rows** and one limiter row with count **20**.
- **M4-04 — crawl and structured data.** `/design-foundation` is removed from robots disallow but retains `noindex` and sitemap exclusion; `/api/` remains disallowed. Filtered discovery URLs omit structured data rather than deriving it from hidden/filter-inconsistent results. SEO regressions cover canonical metadata, robots, sitemap and structured-data behavior.

### M4-01 follow-up — reciprocal ownership and driver-consistent identity (2027-01-01)

**Baseline:** exact head `827a04ce8fe417954ccc1e9373c477350b9086a5`. This follow-up changes only the remaining M4-01 database-isolation issues. M4-02, M4-03, M4-04, approved design, photography, Prisma schema/migrations, planner behavior and all historical evidence remain unchanged. The follow-up commit SHA, changed-file manifest and PR update are recorded in PR #4 after delivery.

- **Reciprocal ownership.** Integration bootstrap now requires exactly one `_aurel_test_bootstrap` row whose `suite` is exactly `aurel-integration` before `clearSuiteOwnedRows` or `seedCanonicalData` can run. An E2E-owned marker refuses with no deletion, reseeding, DDL or other write. E2E bootstrap and cleanup continue to require exactly one `aurel-e2e` marker and refuse integration ownership.
- **Driver-consistent identity.** `parseDatabaseIdentity` uses the installed `pg-connection-string` **2.14.1** parser for effective host, port and database identity, including valid single `host`/`port` query overrides. Duplicate, empty, malformed, comma-separated, credential, session and TLS overrides fail closed; ports must be decimal integers from 1 through 65535. Only Prisma's inert `schema` option is additionally accepted. Validation errors are fixed and sanitized and never interpolate a raw connection URL, username, password or parser error.
- **Shared suite-entry guard.** The same normalized distinct-target check is used by E2E configuration/cleanup and both integration suite entry points. Equivalent integration/E2E targets are refused when both URLs are configured, including targets made equivalent by query overrides.
- **Deterministic regressions.** Unit coverage includes E2E-owned refusal before integration writes, continued integration-owned refusal by E2E, host/port query-override equivalence, duplicate/unsafe override refusal and sanitized malformed credential-bearing URL errors. Real PostgreSQL coverage uses sentinel inquiry/canonical rows to prove a refused integration bootstrap leaves records and the E2E marker untouched, then restores only its own probe state.

#### Follow-up checks (actual results)

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed (`tsc --noEmit`, exit 0). |
| `npm run lint` | Passed (`eslint .`, no errors or warnings). |
| `npm run test:unit` | **15 test files passed; 147/147 tests passed.** |
| Dedicated real-PostgreSQL integration | **2 files passed; 23/23 tests passed** on dedicated `aurel_test` at `127.0.0.1:55432`, with distinct runtime and E2E targets. Includes both reciprocal ownership regressions. |
| Focused isolated E2E startup/submission/cleanup smoke | **2 tests passed** (Chromium desktop and mobile valid concierge submission), using the isolated production server and Playwright teardown. No complete browser suite was rerun. |
| Final dedicated-database state | Integration marker `aurel-integration`; E2E marker `aurel-e2e`; each database has **4 destinations / 6 journeys / 31 itinerary items / 0 inquiries / 0 rate-limit rows**. No E2E state file or port-3000 listener remained. |

The earlier complete non-evidence Chromium result (**190 slots; 171 passed, 19 intentionally skipped, 0 failed**), affected M4 evidence result (**4 slots; 2 passed, 2 skipped**), and four sanitized Lighthouse reports (**100** in every category) are preserved as historical evidence, not rerun or represented as new follow-up measurements.

### Final correction checks (actual results)

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed (`tsc --noEmit`, exit 0). |
| `npm run lint` | Passed (`eslint .`, no errors or warnings). |
| `npm run test:unit` | **15 test files passed; 141/141 tests passed.** Includes E2E configuration/ownership, loopback identity, placeholder secrets, response-clock boundaries and all preserved M1–M4 suites. |
| Dedicated real-PostgreSQL integration | **2 files passed; 21/21 tests passed** on dedicated `aurel_test` at `127.0.0.1:55432`, with runtime `aurel_voyages` distinct. Includes the delayed-repository fixed-window-boundary case. No schema was dropped. |
| Isolated production build | `npm run build:e2e` passed with Next.js **15.5.31**, Prisma **7.10.1** and **20 routes**. The sandbox's blocked native schema-engine download was handled only with the previously documented generation-only `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` workaround; genuine `prisma migrate deploy` is not claimed. |
| Focused concierge/SEO regression | **36 tests passed** across Chromium desktop/mobile, including held-400, SSR/no-JS, the 20-request HTTP concurrency burst and cleanup. |
| Complete non-evidence Playwright | **190 test slots; 171 passed, 19 intentionally skipped project gates, 0 failed** (4.1m), using the isolated production server and Chromium desktop/mobile. |
| Affected M4 visual evidence | **4 slots; 2 passed, 2 intentionally skipped project gates, 0 failed**. Eight affected desktop/mobile PNGs were regenerated and inspected; unrelated evidence was not regenerated. |
| Configuration/ownership refusal probes | Missing E2E configuration, normalized-equivalent runtime targeting and an unowned integration database were refused before browser writes; the unowned database retained **4 destinations / 6 journeys / 31 itinerary items / 0 synthetic rows**. |
| Cleanup isolation probe | Registered synthetic row deleted; unregistered sentinel preserved with an explicit cleanup error; probe-only sentinel/state removed afterward; final E2E counts **0 inquiries / 0 rate-limit rows**, canonical content **4/6/31** intact. |
| WebKit / Firefox | **Not run and not claimed.** WebKit installation previously failed with `ECONNRESET` from both Playwright download hosts. Chromium-only coverage remains a disclosed release-matrix gap. |

### Final Lighthouse laboratory measurements

Lighthouse **13.9.1** and Chromium **158.0.8127.0** measured the final isolated production build on loopback with the dedicated E2E database. Default mobile runs used Lighthouse mobile emulation and simulated throttling; desktop runs used the desktop preset. These are laboratory measurements, **not field Core Web Vitals**. Sanitized, inspectable JSON reports are committed under [`docs/verification/lighthouse/`](verification/lighthouse/); loopback URLs/host identifiers were replaced with a non-routable placeholder and local environment details were removed without changing audit results.

| Route / profile | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT | Fetch time (UTC) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| `/concierge`, default mobile | **100** | **100** | **100** | **100** | **802.576 ms** | **0.02093072622621749** | 83 ms | 2027-01-01T19:20:08.456Z |
| `/`, default mobile | **100** | **100** | **100** | **100** | **950.488 ms** | **0** | 67.756 ms | 2027-01-01T19:20:15.400Z |
| `/concierge`, desktop preset | **100** | **100** | **100** | **100** | **213.710 ms** | **0.0251560512006418** | 0 ms | 2027-01-01T19:20:23.066Z |
| `/`, desktop preset | **100** | **100** | **100** | **100** | **288.388 ms** | **0** | 0 ms | 2027-01-01T19:20:30.313Z |

All four runs meet the laboratory targets of Performance ≥90, LCP ≤2.5 s and CLS ≤0.1. The concierge CLS values are recorded explicitly; they are not represented as zero. Raw sandbox-local reports remain outside Git in the temporary measurement directory; the committed sanitized copies are the durable inspection artifacts.

### Correction limitations and mandatory M5 gate

Environment: Node.js **v22.22.3**, npm **10.9.8**, Next.js **15.5.31**, React **19.3.1**, Prisma **7.10.1**, PostgreSQL **19.0** embedded locally on port 55432, Chromium **158.0.8127.0**. No schema or migration history was changed. Automated axe/keyboard/no-JS checks do not replace a manual accessibility audit. No WebKit/Firefox result, field CWV measurement, public deployment or discretionary CI result is claimed.

**Mandatory M5 deployment gate:** before any public deployment, the owner must provide and verify a valid public **HTTPS** `NEXT_PUBLIC_SITE_URL` origin. The explicit local HTTP fallback and placeholder origins are not valid deployment configuration. M5 deployment, CI, public exposure and the remaining release matrix are not implemented by this correction; stop for independent re-review after delivery verification.

---

## M4 verification record — concierge, API, security, SEO and performance (2027-01-01; original candidate, preserved)

**Baseline:** `b8dbf5764f5a3a2a77858f7f3a34b8f7c7d9628f`. **Branch:** `arena/a904818b-aurel-voyages`. The exact candidate head SHA and complete changed-file manifest are recorded in the M4 pull request after the scoped commit. No changes were made to merged `main` or PRs #1–#3; no discretionary GitHub Actions, public deployment or M5 work was performed.

### Implementation and security decisions

- `/concierge` uses the approved editorial/cinematic design with visible labels, inline Zod-backed errors, keyboard focus management, loading/disabled states, duplicate-submit protection and value preservation after recoverable failures. Success says **“Demo inquiry saved for review.”** and explicitly disclaims email delivery, booking confirmation and a concierge response. The honeypot is labelled, visually hidden and skipped by keyboard Tab; it is never stored.
- Desktop/mobile navigation, homepage, journey details and the populated planner link to the real `/concierge` route. The empty planner CTA remains disabled. Planner state remains browser-local; no itinerary is automatically submitted and no personal information is added to URLs.
- `POST /api/inquiries` is a dynamic Next.js App Router handler using server-only Prisma and the existing `ConciergeInquiry` model with `RECEIVED` status. It enforces JSON media type, a 16 KiB content-length/stream bound, fatal UTF-8 decoding, strict Zod field lengths/email validation, origin and Fetch Metadata checks, safe generic errors and `no-store`/`noindex` responses. Unsupported media returns `415`; malformed/invalid/origin-rejected input returns `400`; temporary identity/store failures return `503`; unexpected failures return a generic `500`.
- The normative limiter is **10 attempts per 15-minute epoch-aligned fixed window per normalized trusted client identifier**. Every POST attempt consumes an attempt before parsing/validation, including malformed, invalid, cross-origin and honeypot requests. The tenth is allowed; the eleventh and later attempts receive `429` without an inquiry insert. Windows are half-open `[start, end)`; `Retry-After` is `ceil((windowEnd - now) / 1000)`. A single atomic PostgreSQL `INSERT … ON CONFLICT` upsert is shared across instances. HMAC-SHA256 keys incorporate the normalized identity and window start; only the 64-character key is persisted, never a raw IP. Expired rows are cleaned up after 24 hours. Clock and repositories are injectable.
- Production identity defaults to Vercel only when `VERCEL=1`, using Vercel-managed forwarding metadata; arbitrary client forwarding headers are not trusted. Missing/untrusted identity, missing/weak `RATE_LIMIT_SECRET`, or an unavailable rate-limit store fails closed. Local/test identity requires explicit `RATE_LIMIT_IDENTITY_MODE=local`; production-mode local use additionally requires `RATE_LIMIT_ALLOW_LOCAL_IDENTITY=1`. The local request-Host origin fallback is restricted to that explicit local/test mode; production origin checks use the configured public origin. No inquiry contents or raw IP addresses are logged, and rate-limited requests are never automatically retried.
- `NEXT_PUBLIC_SITE_URL` configures `metadataBase` and absolute canonical/Open Graph/Twitter/sitemap/robots URLs without inventing a production domain. Public route metadata is unique; JSON-LD is derived from canonical content and contains no invented offers, prices, availability or ratings. `/design-foundation`, API responses and 404s are excluded from indexing. Filtered discovery URLs remain usable, canonically resolve to `/destinations`, and use `noindex, follow`. Security headers include `nosniff`, `DENY`/`frame-ancestors 'none'`, a strict referrer policy and a permissions policy.

### Final checks (actual results)

| Check | Actual result |
|---|---|
| Clean lockfile install | `npm ci --no-audit --no-fund` passed; **516 packages** installed; only the existing `eslint@9.39.2` deprecation warning. |
| `npm run typecheck` | Passed (`tsc --noEmit`, exit 0). |
| `npm run lint` | Passed (`eslint .`, no errors or warnings). |
| `npm run test:unit` | **13 test files passed; 128/128 tests passed.** Includes validation, handler failures/origin/media checks, fixed-window boundaries, identity normalization/HMAC keys, SEO and all M1–M3 suites. |
| Dedicated real-PostgreSQL integration | With `DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:55432/aurel_voyages` and `TEST_DATABASE_URL=postgresql://USER:PASSWORD@127.0.0.1:55432/aurel_test`: **2 files passed; 20/20 tests passed.** The suite refuses a non-dedicated/foreign database and does not drop schemas or tables. |
| Concurrent cross-instance probe | Twenty requests through separate Prisma/repository instances produced exactly **10 HTTP 201 responses, 10 HTTP 429 responses, 10 inquiry rows and one rate-limit row with count 20**. Exact tenth/eleventh and fixed-window rollover behavior, `Retry-After: 450` at `2027-01-01T00:07:30.100Z`, 24-hour cleanup, dedicated-database guards and HMAC-only persistence were also verified. |
| Production build | `DATABASE_URL=.../aurel_voyages PRISMA_SCHEMA_ENGINE_BINARY=/bin/true npm run build` passed, including Next.js type checking; **20 routes generated**, all destination/journey SSG routes present and `/api/inquiries` dynamic. No `metadataBase` warning remained. |
| Full non-evidence Chromium regression | `npx playwright test --grep-invert evidence` against `next start`: **184 test slots; 165 passed, 19 intentionally skipped project gates, 0 failed** (4.1m). Covers concierge/API failures/rate limiting/no automatic retry, navigation/planner integration, axe, keyboard focus, reduced motion, responsive bounds, SEO and metadata. |
| M4 visual evidence | `npx playwright test tests/e2e/evidence-m4.spec.ts`: **4 slots; 2 passed, 2 intentionally skipped project gates, 0 failed**. Eight PNGs captured at 1440×1000 and 390×844 CSS (2× mobile) for default, validation and success states. |
| WebKit / Firefox | **Not run and not claimed.** `npx playwright install webkit` was attempted; WebKit 27.2 downloads failed with `ECONNRESET` from both `cdn.playwright.dev` and `playwright.download.prss.microsoft.com`. This remains a disclosed release-matrix gap. |

### Local production Lighthouse laboratory measurements

Lighthouse **13.9.1** was installed only under `/tmp/aurel-lighthouse` as external measurement tooling; it is not an application dependency. The production server was `next start -H 0.0.0.0` on port 3000 with the seeded local PostgreSQL database. Chromium was **158.0.8127.0**, launched with `CHROME_PATH=/tmp/chromium` and `LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp`. Default mobile runs used Lighthouse's 412×823 mobile emulation and simulated throttling (150 ms RTT, 1638.4 kbps throughput, 4× CPU slowdown); desktop preset runs used 1350×940 emulation, 40 ms RTT, 10240 kbps throughput and 1× CPU. These are laboratory measurements, **not field Core Web Vitals**.

| Route / profile | Performance | LCP | CLS | TBT | FCP | Fetch time (UTC) |
|---|---:|---:|---:|---:|---:|---|
| `/concierge`, default mobile | **100** | **775.32 ms** (0.8 s) | **0** | 73 ms | 775.32 ms | 2027-01-01T18:23:32.945Z |
| `/`, default mobile | **99** | **916.826 ms** (0.9 s) | **0** | 137 ms | 916.826 ms | 2027-01-01T18:23:50.275Z |
| `/concierge`, desktop preset | **100** | **223.258 ms** | **0** | 0 ms | 223.258 ms | 2027-01-01T18:23:57.643Z |
| `/`, desktop preset | **100** | **264.359 ms** | **0** | 2 ms | 264.359 ms | 2027-01-01T18:24:04.391Z |

All four runs meet the proposed laboratory targets of Performance ≥90, LCP ≤2.5 s and CLS ≤0.1. Raw reports are sandbox-local at `/tmp/aurel-lighthouse/concierge-desktop.json` (default mobile concierge), `home-mobile.json`, `concierge-desktop-profile.json` and `home-desktop.json`; the table above is the committed summary. Reproduce with:

```bash
npm install --prefix /tmp/aurel-lighthouse --no-audit --no-fund --save-exact lighthouse@13.9.1
export CHROME_PATH=/tmp/chromium LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp
LH=/tmp/aurel-lighthouse/node_modules/.bin/lighthouse
FLAGS='--headless --no-sandbox --disable-gpu --disable-dev-shm-usage'
$LH 'http://127.0.0.1:3000/concierge' --chrome-flags="$FLAGS" --only-categories=performance --output=json --output-path=/tmp/aurel-lighthouse/concierge-desktop.json --quiet
$LH 'http://127.0.0.1:3000/' --chrome-flags="$FLAGS" --only-categories=performance --output=json --output-path=/tmp/aurel-lighthouse/home-mobile.json --quiet
$LH 'http://127.0.0.1:3000/concierge' --preset=desktop --chrome-flags="$FLAGS" --only-categories=performance --output=json --output-path=/tmp/aurel-lighthouse/concierge-desktop-profile.json --quiet
$LH 'http://127.0.0.1:3000/' --preset=desktop --chrome-flags="$FLAGS" --only-categories=performance --output=json --output-path=/tmp/aurel-lighthouse/home-desktop.json --quiet
```

### Visual evidence and limitations

- `evidence/m4-desktop-concierge.png` and `evidence/m4-desktop-concierge-full.png` — default desktop form and full page.
- `evidence/m4-desktop-concierge-validation.png` — visible inline validation and focus.
- `evidence/m4-desktop-concierge-success.png` — explicit demo-saved success state.
- `evidence/m4-mobile-concierge.png` and `evidence/m4-mobile-concierge-full.png` — default mobile form and full page (780×1688 and 780×4380 PNGs).
- `evidence/m4-mobile-concierge-validation.png` and `evidence/m4-mobile-concierge-success.png` — mobile validation and success states (780×1688).

Environment: Node.js **v22.22.3**, npm **10.9.8**, Next.js **15.5.31**, React **19.3.1**, Prisma **7.10.1**, PostgreSQL **19.0** embedded locally on port 55432, Chromium **158.0.8127.0**. The committed migration was applied directly with its SQL because the sandbox could not download Prisma's native schema engine; genuine `prisma migrate deploy` is not claimed in this sandbox. No schema or migration history was changed for M4, and the independently recorded M2 migration evidence remains historical. Automated axe/keyboard/no-JS checks do not replace a manual accessibility audit. No WebKit smoke, field CWV measurement, public deployment or discretionary CI result is claimed.

---

## M3 correction record — independent review findings M3-01…M3-05 (2027-01-01)

The M3 candidate at `bbf7eaee3bee2cd22baa0bb02bacf1a2b60653da` (PR #3) received independent review (STOP, findings M3-01…M3-05). One scoped correction commit on the same branch (`arena/233464b6-aurel-voyages`) addresses only those findings, followed by a second scoped round-2 commit for the remaining Clear race and evidence framing (see the round-2 addendum at the end of this section). The original M3 record below is preserved unchanged as the historical record of the pre-correction candidate; where its counts or descriptions differ from this section (85 unit tests, 125 passed non-evidence Playwright tests, planner-scoped mobile scroll clearance, no in-M4 customer copy), this section supersedes it. Approved architecture, canonical dataset (4 destinations / 6 journeys), database layer, premium design, existing dependencies and M1/M2 functionality are unchanged; no concierge submission is implemented and the temporary `/#concierge-preview` destination is preserved.

- **M3-01 — discovery navigation race.** `components/discovery-filters.tsx` now keeps one synchronous intended query (state mirrored in a ref) as the single source for typed search and chip toggles: facet clicks merge into the intended query immediately instead of rebuilding from the lagging server `query` prop, so typing then immediately selecting Region/Style preserves both, and rapid facet clicks accumulate. Navigation tracks its own issued hrefs and only treats a URL as committed when it matches the intended query; external navigation (direct links, browser back/forward via `popstate`, other app links) reconciles intended state to the actual URL, and Clear cancels any pending debounce. A stale, slower navigation response therefore cannot overwrite newer input. Chip scrollers gained padding with compensating negative margins so `:focus-visible` outlines are not clipped, and mobile chips are at least 52px tall. Deterministic Playwright regressions hold navigation responses at the network layer (route gate, no sleeps between interactions) and assert URL, pressed chips, search value and results agree: typed-search-plus-Region, rapid facet accumulation, held stale response not overwriting newer input, Clear cancelling a pending debounced search, and back cancelling a pending search / forward restoring committed state; plus a mobile chip-height and unclipped-focus-outline geometry test.
- **M3-02 — planner reorder focus.** `handleMove` in `components/planner.tsx` now identifies the moved stop itself (`state.stops[index]`, by stable destination ID) for focus restoration and mobile accordion expansion, instead of the neighbouring stop; when the original control becomes disabled at a boundary, focus transfers to an enabled logical control on the same stop. The earlier e2e expectation (focus on Rajasthan after moving Kyoto down from first) encoded the bug and is corrected: Kyoto down now leaves order Rajasthan → Kyoto → Amalfi Coast with focus on Kyoto's own Move control. New keyboard regression moves Kyoto down then up across both boundaries (repeated moves, ≥3 stops), asserting same-stop focus, expansion, totals/pace and persisted order at every step.
- **M3-03 — planner/mobile accessibility.** The submission-unavailable disclosure now renders beside the CTA in the summary on desktop and mobile (previously hidden on mobile), still linking the enabled CTA to `/#concierge-preview` with no-submission copy. The summary (`[data-planner-summary]`) is a polite, atomic live region (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`) announcing total days, destination count and pace. Limit explanations are independent and each rendered in a `[data-limit-note]`: the per-stop minimum (1 day), the per-stay maximum (7 days) and the itinerary maximum (14 days) no longer share copy. Mobile clearance: stop controls are at least 52px tall, timeline bottom clearance is 300px, and — scoped to the planner page only via `:has(.planner-summary-card)` — `scroll-padding-bottom: 264px` plus a 210px midnight footer spacer (`body::after`) so even the last footer controls can Tab-scroll fully above the fixed summary; other pages' scroll behaviour and page length are unchanged (their evidence reproduces byte-for-byte, below). A new real-Tab-traversal Playwright test presses Tab from the destination select through every stop control, the summary CTA and into the footer at 390×844 and 360×640, waiting for smooth-scroll to settle at each step and asserting the focused control is inside the viewport, entirely above the fixed summary, and is the actual hit target at its centre.
- **M3-04 — persistence of an existing empty string.** `lib/planner.ts` now treats only missing storage (`null`/`undefined`) as absent. An existing `""` value is invalid JSON and recovers to the empty itinerary with the non-blocking restoration message. Unit coverage separates absent storage from existing empty string (planner suite 22 tests, storage suite 9 tests), and a browser regression seeds `localStorage` with `""` and asserts recovery with the message.
- **M3-05 — copy and visual evidence.** Customer-facing "Concierge requests arrive in M4" / "Concierge · M4" wording was removed from the rendered homepage preview, journey concierge sections and planner copy; replacement copy stays honest (e.g. journey sections: "This preview sends nothing: no message is submitted, and no availability, pricing or booking is implied…", with the homepage preview linked). Assertions were updated to the new copy. New evidence: `evidence/m3-mobile-destinations-empty.png` (mobile empty-search state, captured by the mobile evidence test), `evidence/m3-desktop-planner-reorder-focus.png` and `evidence/m3-mobile-planner-reorder-focus.png` (Kyoto moved down, focus ring on Kyoto's own Move down control, stop still expanded on mobile). Regenerated affected evidence only: M3 desktop/mobile destinations default/filtered/empty shots (chip padding/52px chips), M3 mobile planner canonical/empty/expanded/final-card/inline-validation/keyboard-focus shots (visible disclosure, 52px controls, live-region summary), and the M2-named `desktop-destinations.png`, `mobile-destinations.png`, `desktop-full.png`, `mobile-full.png`, `desktop-journey-amalfi-at-your-own-pace-full.png` and `mobile-journey-amalfi-at-your-own-pace-full.png` whose pages changed (discovery chips, corrected concierge copy). Every other evidence file is byte-for-byte identical to the pre-correction candidate (the evidence suite regenerates deterministically; unaffected pages — e.g. `mobile-collection.png`, `mobile-journey-gallery-focus.png`, `mobile-destination-amalfi-coast-full.png` — reproduced identical bytes and are unmodified in this commit). Total M3 evidence files: 23.

### Correction check results (actual, final run)

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed (`tsc --noEmit`, exit 0) |
| `npm run lint` | Passed (`eslint .`, no errors or warnings, exit 0) |
| `npm run test:unit` | **9 test files passed; 85/85 tests passed** (planner 22 including existing-empty-string invalid payload; planner-storage 9 including dedicated empty-string recovery; discovery and all M1/M2 suites unchanged) |
| `npm run test:integration` (dedicated `TEST_DATABASE_URL` → `aurel_test`) | **1 file passed; 11/11 tests passed** on the suite-owned dedicated test database (bootstrap reseed path; runtime database untouched; the suite by design refuses any foreign database) |
| `npm run build` | Passed (via `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` for the sandbox schema-engine limitation recorded below; generation uses the bundled WASM compiler). **17/17 pages generated**; only the pre-existing `metadataBase` warning (M4 SEO scope) |
| Non-evidence Playwright (production server; Chromium desktop 1440×1000 + mobile 390×844; specs: accessibility, contrast, discovery, images, keyboard, navigation, planner, public-pages) | **144 test slots: 125 passed, 19 skipped (intentional project gates), 0 failed** — includes the new M3-01 held-response race regressions, M3-02 repeated reorder/boundary focus test, M3-03 real-Tab traversal at 390×844 and 360×640, separate limit-note tests, M3-04 empty-string browser recovery, plus all M1/M2 regressions. Focused discovery+planner run during correction: 68 passed, 4 skipped, 0 failed |
| `npm run test:e2e:evidence` (visual + M2 + M3 evidence specs) | **12 test slots: 6 passed, 6 skipped (intentional project gates), 0 failed**; affected evidence regenerated and inspected as listed under M3-05 above |
| WebKit / Firefox | **Not run and not claimed.** The Playwright config defines only Chromium desktop/mobile projects and no WebKit binary was available in this sandbox; verification is Chromium-only, as in M1–M3. |

Environment and limitations are unchanged from the original M3 record below: Node.js v22.22.3, npm 10.9.8, PostgreSQL 16.16 (local `/tmp` cluster; seeded runtime database 4/6/31 plus the dedicated suite-owned `aurel_test`), Chromium 158.0.8127.0 via the documented local-binary harness (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` / `PLAYWRIGHT_CHROMIUM_LIB_PATH`). As before, genuine `prisma migrate deploy` was not executed in this sandbox (schema-engine download unreachable) and is not claimed as passed for this correction — no migration, schema or seed change is introduced, and the independent M2 migration evidence stands. Automated axe/keyboard/no-JS checks do not replace a manual accessibility audit. No GitHub Actions workflow was run. No new dependencies were added (`package.json`/`package-lock.json` untouched by the correction).

#### Correction round 2 — remaining M3-01 Clear race and M3-05 evidence framing (2027-01-01)

Independent re-review approved M3-02, M3-03 and M3-04 as implemented above (their code, tests and evidence are preserved unchanged) and stopped the candidate on two remaining items. One further scoped correction commit on the same branch, from `21ced88ea08222fad7959c51338008b864e92776`, addresses only those items; this addendum supersedes the M3-01 and evidence-count descriptions above where they differ.

- **M3-01 (round 2) — Clear filters reset intent and sequence-classified responses.** The previous implementation kept a permanent set of issued hrefs and classified a server response as an internal confirmation when the href had *ever* been issued. In the sequence Asia select → Asia deselect (bare `/destinations` issued) → Europe select → type `kyoto` → immediately Clear, the cleared bare URL was therefore misclassified as a stale internal confirmation: intended state stayed `{q: kyoto, region: Europe}`, and the pending debounce later resurrected `/destinations?q=kyoto&region=Europe`. A Clear response slower than the 250ms debounce had the same failure through response-time cancellation. `components/discovery-filters.tsx` now uses explicit intent sequencing: every push we issue, Clear activation, same-page `/destinations` anchor activation and browser back/forward takes the next sequence number (`intentSeqRef`); only the *latest* issued href or the *latest* external target (adopted synchronously at activation) can confirm state; a bounded href→sequence map (50 entries) is used solely to recognise obsolete responses (`issuedSeq < latestSeq`), which are ignored so they can never override the latest intent or cancel its pending debounce; external navigation is never classified by historical URL membership. Both Clear links (results-header and empty-state) are handled by one capture-phase document click delegation in `DiscoveryFilters` that, on activation — before any debounce can fire and without waiting for the server response — cancels the pending search synchronously, adopts the empty query, clears the input and records the cleared href as the latest external target; modified clicks (new tab/window) are ignored, and `popstate` now adopts the history URL synchronously the same way. Rapid facet accumulation, direct links, reload and back/forward behaviour are preserved (full suites below). Three deterministic browser regressions (each desktop + mobile, asserting final URL, search input, pressed chips and rendered results/cards): (1) the previously-issued-URL sequence above ending in header Clear; (2) a deliberately held Clear response — the route gate is installed before the initial navigation because the bare payload may be prefetched and reused by the Clear click (observed on mobile) — with input/chips asserted cleared *while the response is held*, the 250ms debounce window fully elapsing under the hold, then release and a further past-debounce no-resurrection wait; (3) the same previously-issued history ending in the empty-state Clear entry point. All six new test slots were verified to **fail against the pre-fix component** (temporarily restored, rebuilt, rerun: 6 failed) and pass with the fix.
- **M3-05 (round 2) — mobile empty-search evidence framing.** `evidence/m3-mobile-destinations-empty.png` (390×844 CSS px, 780×1688) is regenerated with the empty-state card scrolled into the viewport, framing `0 OF 4 DESTINATIONS`, “No destinations found / Nothing matches just yet.” and the empty-state **Clear filters** action; a full-page companion `evidence/m3-mobile-destinations-empty-full.png` (780×4140) keeps the whole-page context. The mobile M3 evidence test was rerun scoped (1 passed); no other evidence file changed (all other mobile captures reproduce byte-for-byte, and no planner/desktop evidence was touched). M3 evidence files now total 24 including the companion.

Round-2 check results (actual, final run): `npm run typecheck` passed; `npm run lint` passed (no errors or warnings); `npm run test:unit` **9 files, 85/85 passed** (unchanged); production build passed (**17/17 pages**, pre-existing `metadataBase` warning only, sandbox `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` as before); discovery spec **40 slots: 38 passed, 2 skipped (project gates), 0 failed**; complete non-evidence Playwright suite (accessibility, contrast, discovery, images, keyboard, navigation, planner, public-pages; Chromium desktop + mobile, production server) **150 slots: 131 passed, 19 skipped (project gates), 0 failed**; mobile M3 evidence test rerun scoped **1 passed** with only the two empty-search files changed. Integration was not rerun in this round (no database, planner or schema code paths changed; the round-1 dedicated-DB 11/11 result above stands). No dependencies, schema, seed data or planner functionality changed; WebKit/Firefox remain not run and not claimed, and genuine `prisma migrate deploy` remains not executed in this sandbox (no migration exists for M3).

#### Correction round 3 — canonical query identity (2027-01-01)

Re-review approved the round-2 Clear corrections and mobile empty-state evidence, and stopped the candidate on one remaining M3-01 identity mismatch. One further scoped commit from `2bfb3539bcbd0ce9decbdfd1d3f20c58d4d42d96` fixes only that mismatch; this addendum supersedes the round-1/round-2 unit and Playwright counts below where they differ.

- **Canonical query identity.** Reproduction: select Europe; select Asia with the second navigation response held; type `kyoto`; release the response. The client issued click-order `region=Europe%2CAsia`, while the server normalized to catalog order `region=Asia%2CEurope`; with no textual match against the latest issued href or the issued-sequence map, the coordinator treated the equivalent server query as an unsignalled external navigation, adopted it wholesale, erased the newer `kyoto` input and cancelled its debounce. Fix: a new pure helper `canonicalizeDiscoveryQuery(query, availableRegions, availableStyles)` in `lib/discovery.ts` normalizes search text exactly as the server does and orders Region/Style tokens by the existing database-derived catalog lists (never mutating its input). `DiscoveryFilters` canonicalizes every intended query in `pushQuery` and `adoptExternalIntent` **before** URL generation and all identity bookkeeping (last-pushed dedupe, latest-issued record, issued-sequence map, expected external target), so client-issued hrefs and server-normalized prop hrefs are the identical canonical strings on both sides. No sequencing, Clear, history, planner, accessibility or persistence behaviour changes.
- **Regressions.** Unit: three new `canonicalizeDiscoveryQuery` tests in `tests/unit/discovery.test.ts` (catalog reordering of reverse-order Region/Style, client-href equals server-derived href for equivalent raw params, idempotence without mutation) — discovery unit suite now 17 tests. Browser (desktop + mobile, held-response deterministic, asserting URL, search input, pressed chips and rendered cards): reverse-order Region (Europe then held Asia, type `kyoto`, release → canonical `q=kyoto&region=Asia%2CEurope` preserved) and reverse-order Style (Wellness then held Heritage, type `rajasthan`, release → canonical `q=rajasthan&style=Heritage%2CWellness` preserved). All four new browser slots were verified to **fail against the pre-fix code** (temporarily restored, rebuilt, rerun: 4 failed) and pass with the fix.

Round-3 check results (actual, final run): `npm run typecheck` passed; `npm run lint` passed (no errors or warnings); `npm run test:unit` **9 files, 88/88 passed** (discovery now 17); production build passed (**17/17 pages**, pre-existing `metadataBase` warning only, sandbox `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` as before); discovery spec **44 slots: 42 passed, 2 skipped (project gates), 0 failed**; complete non-evidence Playwright suite (accessibility, contrast, discovery, images, keyboard, navigation, planner, public-pages; Chromium desktop + mobile, production server) **154 slots: 135 passed, 19 skipped (project gates), 0 failed**. Integration was not rerun in this round (no database, planner, schema or seed code paths changed; the round-1 dedicated-DB 11/11 result stands). No evidence was regenerated or changed in this round (no visual change). No dependencies changed; WebKit/Firefox remain not run and not claimed, and genuine `prisma migrate deploy` remains not executed in this sandbox (no migration exists for M3).

---

## M3 verification record — discovery and planner (2027-01-01)

**Baseline:** `40b7d4c8e0719831c1c75c47383ce108cfd0ef4c` on `main` (M2 merged via PR #2). **Candidate branch:** `arena/233464b6-aurel-voyages`. M3 adds no dependencies, no Prisma schema/migration changes and no seed changes (`prisma/` is untouched by this candidate); the M2 database-safety guarantees and the independent M2 migration evidence recorded below (genuine `prisma migrate deploy` passed; one completed migration `20261231120000_init`; repeat deploy with no pending migrations; migration status up-to-date; migration diff with no difference; seed run twice at 4/6/31 — with the recorded caveat that the full `db:setup` invocation hit a sandbox-specific `tsx` IPC restriction in the reviewer's environment while `node --import tsx prisma/seed.ts` passed there) carry forward unchanged.

### What was implemented

- **Discovery (`/destinations`)** — `lib/discovery.ts` (pure query normalization/filtering) + `components/discovery-filters.tsx` (narrow client controls) + server page (`app/destinations/page.tsx`). Case-insensitive search by destination name/country (trimmed, whitespace-collapsed, lower-cased); Region (Asia/Europe/Africa) and Style (Culture/Coastal/Heritage/Wellness/Nature) filters combined AND across facets and OR within a facet; URL search parameters (`q`, `region`, `style`) are the single source of truth, so direct links, reload and browser back/forward restore identical state. Style availability and the destination→style relationships are derived server-side from database-backed journeys (`getDiscoveryCatalog()` in server-only `lib/data.ts`); no runtime destination/region/style content is duplicated into client constants, and canonical journey counts (Kyoto 2, Rajasthan 1, Amalfi Coast 2, Cape Town 1) are never recomputed from filtered results. Meaningful results count (`Four destinations` unfiltered; `N of 4 destinations` filtered, singular "destination" for 1), an honest empty state ("Nothing matches just yet.") with **Clear filters**, and safe handling of unknown/malformed query values. The premium two-column desktop / one-column mobile grid is preserved with no horizontal page overflow (filter chips scroll only inside their bounded containers). Unknown values are filtered against the database-derived vocabularies in canonical order.
- **Planner (`/planner`)** — `lib/planner.ts` (pure normative rules, independently unit-tested), `lib/planner-storage.ts` (storage boundary), `components/planner.tsx` (client UI with React reducer), `app/planner/page.tsx` (server shell + database-backed catalog + no-JS notice). Heading **Plan your journey**, subheading **A journey shaped around you.** Desktop: editable timeline left, premium summary right (`md:col-span-5 lg:col-span-4`, sticky on large screens). Mobile: single-column accordion stop cards plus a fixed bottom summary with safe-area padding (`env(safe-area-inset-bottom)` via `.planner-summary-card`) and bottom spacing so the final card is never obstructed. Add/remove/reorder/increase/decrease with large targets; keyboard-accessible **Move up**/**Move down** (no drag-and-drop); focus moves to a logical control after add (new stop), remove (neighbouring stop, or the destination select when the last stop is removed), reorder (moved stop) and duration edits. Rules: empty is valid; max 4 unique destinations; integer 1–7 days per stop; max 14 total days; new stops default to 2 days and append; duplicates/invalid operations are rejected without mutation and never silently clamped, with accessible inline explanations (`role="status"`); minus disables at 1 day, plus disables at 7 days or at the 14-day total. Pace: Relaxed `T >= 3N`, Balanced `2N <= T < 3N`, Active `T < 2N`, empty `Not set`; reordering preserves totals/pace. Summary text uses correct singular/plural (`1 day · 1 destination · Active`). The canonical populated visual demo (Kyoto 2, Rajasthan 3, Amalfi Coast 2 = **7 days · 3 destinations · Balanced**) exists only as evidence — it is not a default or bookable itinerary, and a fresh browser starts empty.
- **Persistence** — versioned `localStorage` key `aurel-voyages:planner:v1` storing only destination IDs, ordered stops and whole-day durations. Server render and first client render are always empty; restoration happens after mount and the persistence effect is hydration-gated so the initial empty state can never overwrite saved data. Saved state is validated against the database-backed catalog (malformed JSON, unknown IDs, duplicates, fractional/out-of-range days, >4 stops, >14 total days all recover to empty with a non-blocking `role="status"` message). Storage read/write exceptions fall back to "Saved for this session only"; otherwise "Saved in this browser". Empty state copy **Add a destination to begin.** and empty summary **0 days · 0 destinations · Not set** are exact. A `<noscript>` notice states that interactive planning requires JavaScript, while public navigation (including the mobile disclosure) keeps working without JavaScript.
- **Navigation/CTA** — Planner now links to the functional `/planner` in desktop nav, mobile drawer and the reviewer-only design-foundation nav, with correct `aria-current="page"` active state. The homepage planner preview keeps its `#planner-preview` anchor (now a premium section linking to `/planner`); obsolete customer-facing M3/deferred language was removed. The planner has a single CTA, **Request concierge**, disabled (`aria-disabled`) when empty and enabled only for a valid non-empty itinerary — **documented temporary deviation:** for M3 it links to `/#concierge-preview` with explicit "Inquiry submission is not available yet … no itinerary is sent" copy, instead of the handoff's M4 `/concierge` route. No inquiry submission, personal data in URLs, concierge form or dead link is introduced.
- **Architecture preserved** — Next.js App Router, strict TypeScript, Tailwind, Motion, PostgreSQL/Prisma; Server Components for database content (`/destinations` is server-rendered per request from search parameters; `/planner` is a prerendered static shell carrying an empty state and the catalog needed for client validation), narrow Client Components for filters/planner, pure TypeScript rules/validation modules, existing design tokens. M1/M2 pages were not redesigned (only nav destinations, the homepage planner preview copy/link, and the destinations listing controls changed as scoped above).

### Check results (actual, this candidate)

| Check | Actual result |
|---|---|
| Clean lockfile install | `npm ci --no-audit --no-fund` passed; **515 packages** (dependency tree and lockfile unchanged by M3); only the known `eslint@9.39.2` deprecation warning |
| `npm run typecheck` | Passed (`tsc --noEmit`) |
| `npm run lint` | Passed (`eslint .`, no errors or warnings) |
| `npm run test:unit` | **9 files passed; 83/83 tests passed** — includes new `discovery` (14: normalization incl. case/whitespace, repeated/comma values, vocabulary-driven synthetic catalogs, URL building, combined AND filtering, DB-relationship-only style availability, non-mutation), `planner` (21: pace boundaries incl. singular/plural summary text, add/default-2-days/append, duplicate/unknown/full rejections, per-stop and 14-day limits, remove/reorder order-invariance, exactly-at-boundary disable predicates, persisted-state validation incl. synthetic >4-stop catalogs) and `planner-storage` (8: round-trip, malformed/unknown/duplicate/fractional recovery, unavailable-storage fallback) suites |
| `npm run test:integration` (dedicated `TEST_DATABASE_URL`, empty `aurel_test`) | **1 file passed; 11/11 tests passed** — rebuilt an empty dedicated test database first (the suite by design refuses pre-existing foreign objects; the runtime database was not touched). M2 database safety is unchanged |
| `npm run build` | Passed (via `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` for the sandbox schema-engine limitation recorded under M2 below; generation itself uses the bundled WASM compiler). 17/17 static pages generated; `/planner` prerenders as a static shell, `/destinations` renders dynamically per request; only the known `metadataBase` warning |
| `npx playwright test --grep-invert evidence` (production server, Chromium desktop + mobile) | **126 test slots: 109 passed, 17 skipped (intentional project gates), 0 failed** — includes new `discovery.spec.ts` (search case-insensitivity, country search, combined filters, direct-link/reload/back-forward, clear-filters, empty state, malformed values, canonical counts, chip-container bounds at 360/390, bounds at 360/390/768/1024/1440) and `planner.spec.ts` (headings/empty/disabled CTA, canonical build + persisted payload shape (IDs only), reload restore, duplicate rejection, per-stop/total boundaries, keyboard reorder, remove-focus behaviour, invalid-save recovery, unknown-ID recovery, storage-failure session fallback, CTA behaviour, axe WCAG 2.2 + reduced-motion audits, mobile accordion/sticky-summary/final-card clearance, bounds at all widths, no-JS notice + navigation, nav current state) plus all M1/M2 regressions |
| `npm run test:e2e:evidence` (visual + M2 + M3 evidence specs) | **12 test slots: 6 passed, 6 skipped (intentional project gates), 0 failed**; M3 evidence regenerated (table below) and M1/M2 evidence regenerated where homepage/listing/menu copy changed |
| WebKit / Firefox | **Not run and not claimed.** The Playwright config defines only Chromium desktop/mobile projects and no WebKit binary was available in this sandbox (browser downloads are unreachable here); verification is Chromium-only, as in M1/M2. A WebKit mobile smoke remains a disclosed gap for a normal environment |

Environment: Node.js v22.22.3, npm 10.9.8, PostgreSQL 16.16 (local `/tmp` cluster, seeded 4/6/31), Chromium 158.0.8127.0 via the documented local-binary harness (`PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` / `PLAYWRIGHT_CHROMIUM_LIB_PATH`). As in M2, `prisma migrate deploy` itself was not executed in this sandbox (schema-engine download unreachable); M3 introduces no migration, and the independent M2 migration evidence above stands. No GitHub Actions workflow was run.

### M3 visual evidence

Captured by `tests/e2e/evidence-m3.spec.ts` at 1440×1000 (desktop, scale 1) and 390×844 CSS px (mobile, scale 2 → 780×1688 PNGs), each alongside real viewport-bounds assertions; full-page captures included where listed.

| File | Pixel dimensions | Shows |
|---|---:|---|
| `evidence/m3-desktop-destinations-default.png` (+ `-full`) | 1440×1000 (2356) | Discovery default: search, Region/Style chips, `Four destinations`, 2-column grid |
| `evidence/m3-desktop-destinations-filtered.png` | 1440×1000 | Region Asia + Style Coastal pressed, `1 of 4 destination`, Clear filters |
| `evidence/m3-desktop-destinations-empty.png` | 1440×1000 | Empty results state with Clear filters |
| `evidence/m3-desktop-planner-empty.png` | 1440×1000 | Empty planner, `0 days · 0 destinations · Not set`, disabled CTA |
| `evidence/m3-desktop-planner-canonical.png` (+ `-full`) | 1440×1000 (2026) | Canonical itinerary, summary `7 days · 3 destinations · Balanced`, stops 2/3/2 |
| `evidence/m3-mobile-destinations-default.png` (+ `-full`) | 780×1688 (5932) | Mobile discovery, bounded scrolling Style chips |
| `evidence/m3-mobile-destinations-filtered.png` | 780×1688 | Europe + Wellness filtered to Amalfi Coast |
| `evidence/m3-mobile-planner-empty.png` (+ `-full`) | 780×1688 (4172) | Empty mobile planner with sticky summary |
| `evidence/m3-mobile-planner-canonical.png` (+ `-full`) | 780×1688 (4626) | Canonical mobile planner + sticky summary |
| `evidence/m3-mobile-planner-expanded-sticky-summary.png` | 780×1688 | Expanded Kyoto stop above the fixed summary |
| `evidence/m3-mobile-planner-final-card.png` | 780×1688 | Final Amalfi card fully above the sticky summary |
| `evidence/m3-desktop-planner-keyboard-focus.png` / `evidence/m3-mobile-planner-keyboard-focus.png` | 800×234 / 780×578 | Visible gold `:focus-visible` ring on the duration control |
| `evidence/m3-desktop-planner-inline-validation.png` / `evidence/m3-mobile-planner-inline-validation.png` | 800×344 / 780×822 | Inline "Kyoto is already in your itinerary." rejection |

### M3 decisions and limitations

- **Temporary concierge deviation (documented):** enabled planner CTA → `/#concierge-preview` for M3, with inquiry-unavailable copy; `/concierge` itself is M4 scope. No form, submission, or personal data handling exists in M3.
- **Facet semantics:** Region and Style combine as AND across facets and OR within a facet (e.g. Asia + Coastal = Kyoto; Wellness + Heritage = Amalfi Coast + Rajasthan). Search always ANDs with facets. This matches the pure-rule unit tests and is asserted in e2e.
- **URL canonicalization:** the discovery client pushes normalized search text (trimmed, collapsed, lower-cased) so URLs are canonical; the server re-normalizes any hand-written/linked values the same way and ignores unknown tokens rather than echoing them.
- **Summary grammar:** singular/plural is exact (`1 day · 1 destination`), while the required empty/canonical strings are unchanged.
- **Rendering:** `/destinations` is dynamic per request because URL search parameters are its source of truth; `/planner` is a static shell whose only server content is the catalog (IDs/names/countries needed to validate restored IDs). Planner state is never rendered on the server beyond the deterministic empty state.
- **Limitations:** Chromium-only browser verification (no WebKit result claimed); `prisma migrate deploy` not re-executed in this sandbox (no M3 migration exists; independent M2 migration evidence stands); automated axe/keyboard/no-JS checks do not replace a manual accessibility audit; persistence is per-browser/per-device by design (no account sync — M5 territory).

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

## M4.5A record — premium visuals and content (2027-01-02)

**Baseline:** `67774ea2e79ac1a8056868bbfe05b045d20041eb` (main). **Branch:** `arena/c9d11ba5-aurel-voyages` (the session branch; not renamed). **PR:** #5, open for independent review; **not merged**. The first M4.5A commit is `e63456f`; the review-round-1 correction is `5ccd10c`; this review-round-2 correction follows it on the same branch.

### Actual results (this sandbox, Chromium only)

| Check | Result |
|---|---|
| Locked install | `npm ci` succeeded on the baseline. Dev-only RTL/jsdom packages added with exact pins (`@testing-library/react` 16.3.0, `@testing-library/dom` 10.4.0, `jsdom` 26.1.0). |
| Typecheck (`npx tsc --noEmit`) | Pass (final code) |
| ESLint (`npx eslint .`) | Pass (final code) |
| Vitest (unit, component, PostgreSQL integration) | **Final: 24 files, 202 tests passed.** Includes `tests/components/*` RTL tests, `tests/unit/day-ranges.test.ts`, `tests/unit/migration-allowlist.test.ts`, and integration `database.test.ts`, `inquiries.test.ts` and `editorial-content.test.ts` (integration ran against the dedicated `aurel_test` database, not skipped). Superseded earlier counts: 22 files / 188 (round 0), 23 files / 191 (round 1). |
| Production build (`npm run build:e2e`: prepares the dedicated E2E DB, then `npm run build`) | Pass; `/journeys` and detail routes generated |
| Playwright (full suite, `/tmp/run-e2e.sh`, Chromium desktop and mobile, fresh `aurel_e2e_test`, `build:e2e` first) | **Final: 191 passed, 29 skipped, 0 failed, exit 0** (log `/tmp/e2e-r3-final.log`). The 29 skips are project-specific `test.skip` guards (mobile-only or desktop-only audits; includes 2 in `journeys.spec.ts`). Superseded: 179 / 27 / 0 from round 0. |
| Rendered contrast (`tests/e2e/contrast.spec.ts`) | Pass on desktop and mobile in the final run, with the assertions unchanged. Review round 2 changed the mobile detail-hero scrim (lighter vertical stops) and removed the mobile-only text wash. Earlier lightened attempts failed (Amalfi label 3.54:1, Kyoto label 4.35:1) and were reverted; the desktop text-side wash was restored after a 4.31:1 Kyoto label failure. |
| Accessibility, keyboard, reduced motion, responsive | Covered by the full Playwright pass above |
| `prisma migrate deploy` | **Not executed.** The Prisma schema engine cannot be downloaded in this sandbox; `PRISMA_SCHEMA_ENGINE_BINARY=/bin/true` was used for client generation only. The additive SQL is applied by the integration bootstrap through `$executeRawUnsafe` (empty database: all migrations; owned database: the allowlisted plan only). That is **not** a `migrate deploy` result. |

### Review round 2 (correction commit on PR #5)

Independent review findings addressed, with assertions kept:

1. **Mobile detail-hero visibility and contrast.** The mobile-only text wash was removed and the mobile `.hero-scrim` stops were lightened (0.96/0.88/0.54/0.84 → 0.94/0.80/0.40/0.78). Rendered AA contrast on mobile and desktop still passes for every canonical detail page.
2. **Rajasthan hidden behind the mobile text panel.** The collection and destinations cards are portrait on mobile (`aspect-[4/5]`) and revert to the landscape frame from `md` up. Before/after evidence is in `evidence/m45a-review/`.
3. **`/journeys` regression coverage.** New `tests/e2e/journeys.spec.ts`: exactly six cards with correct `/journeys/[slug]` links and detail-page resolution; canonical, `og:url`, Twitter card and indexable robots; ItemList with six ordered `Trip` items; keyboard Tab and Shift+Tab across cards; axe WCAG 2.2 A/AA; bounds at 360/390/768/1024/1440; no-JS rendering of all six cards. Desktop and mobile screenshots: `evidence/m45a-review/desktop-journeys.png`, `evidence/m45a-review/mobile-journeys.png`.
4. **Editorial persistence.** New `tests/integration/editorial-content.test.ts` (PostgreSQL, 6 tests): raw JSONB for all four destinations and six journeys equals the authored records; the data layer returns every record with no parser drops; illustrative stays contain no prices, availability or guarantees.
5. **Owned-database migration allowlist hardened.** The prefix-only check is replaced. Each reviewed migration is pinned by SHA-256 of its exact bytes (`cd0d2d67…c212c1d`). Every statement must match the full anchored grammar (`ALTER TABLE "Destination|Journey" ADD COLUMN IF NOT EXISTS "<col>" JSONB NOT NULL DEFAULT '[]'`), with no trailing text. Validation runs for the whole plan before the first `$executeRawUnsafe`. Unit tests (`tests/unit/migration-allowlist.test.ts`) cover: the committed set plans exactly 5 statements; an unreviewed folder is refused; an allowed prefix followed by `DROP COLUMN` is refused both when the file changed and when it was re-pinned; a trailing clause in one statement is refused; a rejected replay calls `$executeRawUnsafe` zero times. Reciprocal ownership guards (integration-owned DB refused by E2E bootstrap, and E2E-owned DB refused by integration) are unchanged and still covered by `database.test.ts`.
6. **Copy and records.** The How It Works, editorial-source and attribution wording was re-checked. Loading boundaries are described as removed and **not implemented**.

Regenerated evidence (mobile only; desktop evidence is byte-identical to the committed files): `mobile-collection.png`, `mobile-destination-amalfi-coast(.full).png`, `mobile-detail-menu-open.png`, `mobile-full.png`, `mobile-hero.png`, `mobile-home.png`, `mobile-menu.png`, `mobile-journey-amalfi-at-your-own-pace(.full).png`, `m3-mobile-destinations-default-full.png`. Before copies: `evidence/m45a-review/before/`. After copies: `evidence/m45a-review/after-*.png`.

### Failures found and fixed during the run (not weakened)

0. Review round 2 only: the new `/journeys` spec asserted no robots meta tag; the page intentionally sets `index, follow`. The assertion now checks that indexing is allowed. The first integration typecheck failed on a mock type; the bootstrap parameter is now a minimal `$executeRawUnsafe` signature.

1. Lightened scrims failed rendered-contrast tests → scrims restored to `main`.
2. Footer credit line showed internal review wording → displayed as "Voluntary credit provided."; the test now checks the credit wording, not the review sentence.
3. Loading boundaries on `/journeys/[slug]` and `/destinations/[slug]` caused a 200 status for unknown slugs and blocked no-JS content (the suspense fallback does not resolve without JS). These routes are statically generated, so the boundaries were removed along with `components/route-loading.tsx`.
4. Mobile drawer and desktop nav assertions predated the new Journeys link → updated to four links.
5. Concierge band gained a second CTA ("Browse journeys") → focus-order test now checks it.
6. Owned-database reuse path now re-applies the additive migration and runs the non-destructive canonical upsert → unit test updated to assert only additive `ADD COLUMN IF NOT EXISTS` statements and one seed call.

### Earlier interrupted runs

The first baseline run on the pre-edit tree was interrupted by the operator (exit 143) after 101 passed and 12 failed. The 12 were chromium-mobile 45 s timeouts, which a stale dev server from an earlier run most likely caused. Those runs are not cited as results.

### Not done in M4.5A

- **No new photographs.** No candidate could be verified: Wikimedia Commons, the Unsplash licence page and Wikipedia could not be fetched. See `docs/image-attributions.md`.
- **Seasonal and factual copy is not verified against official sources.** Sources are listed in `docs/editorial-sources.md` with a release gate.
- **`/journeys` evidence** is in `evidence/m45a-review/` (desktop and mobile). Desktop homepage/detail evidence from the first M4.5A commit was not regenerated in round 2 because those layouts were unchanged.
- **Plain `npm run build`** needs a migrated database because `generateStaticParams` queries PostgreSQL. This is pre-existing. `build:e2e` prepares the database and was used for the verified build.
- **Canonical counts** remain 4 destinations, 6 journeys and 31 itinerary items (`EXPECTED_SEED_COUNTS`, verified by integration tests).

### Release requirements carried forward

- Before public release: verify every row in `docs/editorial-sources.md` against its official source.
- Before any new photo: fetched licence, creator, attribution and modification records.
- Before deployment: `prisma migrate deploy` must run successfully against a real database, and the HTTPS `NEXT_PUBLIC_SITE_URL` gate applies.
- **Photographs and editorial facts.** Unchanged in round 2: no new photographs; seasonal and factual copy remains unverified against official sources.
- **Browsers.** Chromium only. WebKit and Firefox were not run.

### M5 release gates (explicit, not done)

1. Verify every editorial claim in `docs/editorial-sources.md` against its official source and record the result there.
2. Run `prisma migrate deploy` successfully against a real database. It has not run in this sandbox.
3. Fetch licence, creator, attribution and modification records before any new photograph is added.
4. Set a public HTTPS `NEXT_PUBLIC_SITE_URL` before deployment.

