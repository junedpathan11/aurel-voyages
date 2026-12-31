# Aurel Voyages — Design System & Architecture Handoff

**Status:** Revised for final review following approval with minor fixes. No application code has been implemented.

**Revision scope:** These updates clarify planner behavior, screen specifications, inquiry rate limiting, and asset licensing. The approved MVP feature scope is unchanged. The inquiry transport is adjusted from a server action to a route handler solely to support standard HTTP `429` and `Retry-After` responses; this is an implementation detail, not a feature-scope change.

**Visual references:** The eight existing mockups in this folder are AI-generated concept references, not final approved screens or approved production photography. Where a mockup conflicts with this document, this document is the source of truth for the final handoff.

## 1. Final design system

### Brand direction

Aurel Voyages should feel like an editorial travel journal composed by a private concierge: cinematic photography, restrained motion, generous space, elegant serif display type, and deep charcoal/ivory surfaces with subtle gold accents. It should not rely on neon effects, glassmorphism, generic dashboard patterns, autoplay carousels, or animation for its own sake.

### Color tokens

| Token | Value | Approved use | Contrast / usage note |
|---|---|---|---|
| `ivory` | `#F3EFE6` | Primary page background | Charcoal on ivory is approximately 14.09:1. |
| `surface` | `#E9E2D6` | Subtle cards and form surfaces | Use charcoal text; approximately 12.56:1. |
| `charcoal` | `#20211F` | Primary text, primary buttons, dark surfaces | Ivory on charcoal is approximately 14.09:1. |
| `muted` | `#55554F` | Secondary text on ivory | Approximately 6.54:1; do not use on photography. |
| `gold` | `#A58A5B` | Decorative rules, ornaments, and accents on charcoal | Approximately 4.92:1 on charcoal. Do not use for small text on ivory. |
| `gold-text` | `#6B5530` | Accessible gold links/labels on ivory | Approximately 6.17:1 on ivory. Do not use on charcoal. |
| `error` | `#8A3B32` | Error text on ivory | Approximately 6.65:1 on ivory. |
| `white` | `#FFFFFF` | Text on dark surfaces only | Approximately 16.17:1 on charcoal. Photography requires a tested scrim. |

**Contrast rule:** Gold `#A58A5B` on ivory is approximately 2.87:1 and is not approved for text. White on gold is approximately 3.29:1 and is not approved for normal-size button text. Use the approved foreground/background pairings above and test all text over photography with a charcoal scrim.

### Typography

- **Display:** Cormorant Garamond, weights 400 and 500.
- **Body and UI:** Inter, weights 400, 500, and 600.
- **Fallbacks:** Georgia/serif for display; system sans-serif for UI.
- Load fonts through the Next.js font system so they are self-hosted at build time; do not depend on a runtime font CDN.

| Role | Desktop reference | Mobile reference | Treatment |
|---|---:|---:|---|
| Display | 72px / 76px line height | 44px / 48px | Serif, slight negative tracking |
| H1 | 56px / 60px | 36px / 40px | Serif |
| H2 | 32px / 36px | 28px / 32px | Serif |
| H3 | 24px / 28px | 22px / 26px | Serif |
| Body | 16px / 26px | 16px / 24px | Sans-serif; maximum 65ch for long copy |
| Small | 14px / 20px | 14px / 20px | Sans-serif |
| Label | 12px / 16px | 12px / 16px | Uppercase, tracked; never below 12px |
| Button | 16px / 24px | 16px / 24px | Sans-serif, medium weight |

Use one semantic H1 per page. Headings must follow document structure, not merely visual size. Form fields require visible labels; placeholders are not labels.

### Spacing and layout

- Base spacing unit: **4px**.
- Spacing scale: **4, 8, 12, 16, 24, 32, 48, 64, 96px**.
- Container maximum width: **1280px**.
- Horizontal gutters: **64px desktop**, **32px tablet**, **20px mobile**.
- Grid: **12 columns desktop**, **8 columns tablet**, **4 columns mobile**.
- Grid gap: **24px desktop**, **16px mobile**.
- Card padding: **24px desktop**, **20px mobile**.
- Section spacing: **64px desktop**, **48px mobile**.
- Radii: **4px** for buttons and inputs; **12px** for cards. Do not mix pill and rectangular button treatments.
- Breakpoints: mobile below 768px; tablet 768–1023px; desktop 1024px and above.
- Reference viewports: **1440 × 1000 desktop** and **390 × 844 mobile**. Also test 360px, 768px, 1024px, and 1440px widths.
- No horizontal page scrolling. Sticky mobile actions must respect safe-area insets and must not cover the final content.

### Components

#### Wordmark and navigation

- Use one lockup everywhere: **AUREL VOYAGES**, single-line, uppercase serif wordmark, currentColor.
- Desktop navigation: **Destinations**, **Planner**, **Concierge**.
- Mobile navigation: the same wordmark and a menu button containing the same three destinations.
- The wordmark links to `/`. Active navigation uses a consistent underline or gold-text indicator.
- Remove Journal, Stories, Inspiration, Private Travel, My trips, global account/search controls, sign-in, and all AI actions.
- On photography, use the inverse navigation treatment with a tested charcoal scrim.

#### Buttons and links

| Variant | Background | Text | Border | Approved use |
|---|---|---|---|---|
| Primary | Charcoal | Ivory | Charcoal | Main action on light surfaces |
| Inverse | Ivory | Charcoal | Ivory | Main action on imagery with a scrim |
| Secondary | Transparent | Current color | Current color, 1px | Secondary action |
| Text link | Transparent | Current color | None | Inline or tertiary action; underline on hover/focus |

Buttons and inputs have a 4px radius, 48px minimum desktop height, and 52px minimum mobile height. Include visible hover, active, disabled, and focus states. Focus uses a 2px outline with 2px offset: `gold-text` on ivory or ivory on charcoal.

#### Cards, forms, galleries, and planner

- Destination cards use a consistent image ratio and content hierarchy: place label, destination name, country, and derived journey count.
- Journey cards use the same title/metadata hierarchy as journey detail pages.
- Forms use visible labels, 4px-radius inputs, inline error text, and a server-validated success/error state.
- Galleries are keyboard accessible, have labelled controls, and never autoplay.
- Desktop planner: day timeline on the left and summary on the right.
- Mobile planner: single-column accordion cards with a sticky summary and concierge action.
- Motion is limited to restrained opacity/transform transitions of roughly 150–250ms. Honor `prefers-reduced-motion: reduce`; remove nonessential movement and keep all content in its final, readable state.

## 2. Canonical content and data rules

### Destinations

| Destination | Country | Region | Canonical journey count |
|---|---|---|---:|
| Kyoto | Japan | Asia | 2 |
| Rajasthan | India | Asia | 1 |
| Amalfi Coast | Italy | Europe | 2 |
| Cape Town | South Africa | Africa | 1 |

There are **six journeys total**. Journey counts must be derived from destination/journey relations or queries, never typed separately into cards or pages.

### Seed journeys

| Destination | Journey title | Duration | Style |
|---|---|---:|---|
| Kyoto | Kyoto, in stillness | 4 days | Culture |
| Kyoto | Kyoto & the Kansai coast | 6 days | Coastal |
| Rajasthan | Rajasthan, in color | 5 days | Heritage |
| Amalfi Coast | Amalfi, at your own pace | 7 days | Coastal |
| Amalfi Coast | Amalfi slow days | 4 days | Wellness |
| Cape Town | Cape Town & the Winelands | 5 days | Nature |

The canonical featured journey is **Amalfi, at your own pace**, with metadata **7 days · 6 nights · Private villa · Small group**. Use that title and metadata on the homepage, destination page, journey page, and any planner reference.

The planner’s populated visual-demo state is **Kyoto 2 days, Rajasthan 3 days, Amalfi Coast 2 days**, producing **7 days · 3 destinations · Balanced**. It is an editable demonstration itinerary, not a claim that these are prebuilt packages.

All sample content must be identified as demo content in the README. Do not invent availability, reviews, real prices, or a real concierge response.

## 3. Deterministic planner rules

These rules are normative. Planner calculations must be pure functions of the current stops, use integer arithmetic, and run after every add, remove, reorder, or day edit. Reordering changes position only; it never changes total days or pace.

### State and duration limits

- A valid non-empty planner contains **1–4 stops**. An empty planner is allowed only as the initial or emptied state.
- Each stop has a unique destination ID and a whole-number duration of **1–7 days**.
- Total days equal the sum of stop durations. A non-empty itinerary has a maximum of **14 total days**. Travel or transfer time is not added automatically.
- A new stop appends to the end with a default of **2 days**. If adding it would exceed the stop, per-stop, or total-day limit, reject the addition without changing state and show an inline explanation. Do not silently clamp the duration.
- The minus control is disabled at 1 day. The plus control is disabled at 7 days per stop or when the itinerary is already at 14 total days. Adding a duplicate destination is rejected; adding a fifth distinct destination is rejected.
- The concierge action is disabled in the empty state and enabled only for a valid non-empty planner.

### Pace calculation

For a valid non-empty planner, let `T` be total days and `N` be the number of stops:

- **Relaxed** when `T >= 3 × N`.
- **Balanced** when `2 × N <= T < 3 × N`.
- **Active** when `T < 2 × N`.

Use the exact labels **Relaxed**, **Balanced**, and **Active** everywhere. Do not use rounded averages or floating-point thresholds. Pace is descriptive only; it never changes stop order or durations.

| Total days | Stops | Calculated pace |
|---:|---:|---|
| 7 | 3 | Balanced |
| 6 | 3 | Balanced |
| 5 | 3 | Active |
| 9 | 3 | Relaxed |
| 1 | 1 | Active |
| 0 | 0 | Not set |

### Edge cases and persistence

- Removing the last stop produces the empty state: `0 days · 0 destinations · Not set`, with the concierge action disabled.
- Malformed JSON, unknown destination IDs, duplicate IDs, non-integer or out-of-range days, more than four stops, or a total above 14 days invalidates the saved state. Ignore that saved state, start empty, and show a non-blocking restoration message. Never silently repair or clamp it.
- If localStorage is unavailable or full, continue in memory for the current session and show `Saved for this session only` rather than crashing.
- Server rendering and the first client render use the empty planner state. Restore localStorage only after mount to avoid hydration mismatches.
- Unit tests must cover the pace boundaries, 1-day and 7-day stop limits, 14-day total limit, four-stop limit, duplicate rejection, removal to empty, reorder invariance, and invalid persisted state.

## 4. Final desktop and mobile screen specifications

The eight existing mockups cover the four primary screen types below. The following specifications are normative for implementation and final visual review.

| Screen | Desktop specification | Mobile specification | Required behavior |
|---|---|---|---|
| **Home `/`** | See the final homepage specification below: cinematic hero, canonical featured journey, and consistent navigation/CTAs. | See the final homepage specification below: stacked hero and featured card using the same copy and data. | `Explore destinations` links to `/destinations`; `Speak with a concierge` links to `/concierge`. No sign-in or AI action. |
| **Destinations `/destinations`** | Editorial H1 and subhead, search plus **Region** and **Style** filters above a two-column destination grid, with four canonical destination cards. | H1, full-width search, horizontally scrollable Region/Style chips, and single-column cards with large touch targets. | Filters use URL search params and survive reload. Include a useful empty state and Clear filters action. Season and budget filters are deferred. |
| **Journey detail `/journeys/[slug]`** | Cinematic hero, breadcrumb, canonical title/metadata, overview, day-by-day timeline, and a quiet concierge request card. | Stacked hero and content, with a large sticky **Request this journey** action and readable day cards. | Use the canonical Amalfi content where applicable. Gallery controls are keyboard accessible. No payment, availability, map, or booking claim. |
| **Planner `/planner`** | See the final planner specification below: two-column timeline and summary with auto-save. | See the final planner specification below: single-column accordion and sticky summary with auto-save. | Apply all deterministic rules in Section 3. No AI, PDF export, sharing, sign-in, separate review route, or server-side itinerary account. |

### Final homepage specification

**Shared content and brand**

- Use the single-line **AUREL VOYAGES** wordmark and the navigation **Destinations**, **Planner**, **Concierge** on both breakpoints.
- Use the eyebrow **PRIVATE JOURNEYS** without a year, the headline **The art of going further.** with a final period, and the CTAs **Explore destinations** and **Speak with a concierge**.
- Feature **Amalfi, at your own pace** with metadata **7 days · 6 nights · Private villa · Small group**. Use the same title and metadata on desktop and mobile.

**Desktop — 1440 × 1000 reference**

- Use an 80px header and a full-bleed cinematic hero approximately 720px high, followed by a restrained featured-journey strip.
- Place hero copy left-aligned within the standard container, using the 72px display style and a tested charcoal scrim behind text.
- Use the inverse primary button for **Explore destinations** and the secondary button for **Speak with a concierge**. Use a wide crop of the same licensed hero asset selected for mobile.

**Mobile — 390 × 844 reference**

- Use a 64px header, 20px gutters, and a stacked hero with a minimum height of `calc(100svh - 64px)` with a `100vh` fallback.
- Use the 44px display style, stacked full-width primary CTA, and a separate secondary concierge link. Place the featured-destination card after the hero so it never covers the CTAs.
- Use a portrait art-directed crop of the same licensed asset. Preserve safe-area spacing and do not introduce horizontal scrolling.

**Motion:** Use only restrained opacity/transform transitions. Reduced-motion mode removes nonessential hero movement and leaves all copy and CTAs immediately readable.

### Final planner specification

**Shared content and actions**

- Use the same H1 **Plan your journey** and subhead **A journey shaped around you.** on desktop and mobile. Remove the mockup progress indicator because no separate multi-step review flow exists.
- Valid changes auto-save to localStorage. Show `Saved in this browser` after a successful save, or `Saved for this session only` when storage is unavailable.
- The only planner CTA is **Request concierge**, linking to `/concierge`; it is disabled in the empty state. The mockup’s separate **Save itinerary** and **Review itinerary** controls are replaced by auto-save and this single CTA. No inquiry is created automatically.
- The populated visual-demo summary is **7 days · 3 destinations · Balanced**. Empty state copy is **Add a destination to begin.** All calculations and edge cases follow Section 3.

**Desktop — 1440 × 1000 reference**

- Use an 80px header, a two-column layout with the editable day timeline on the left and the summary card on the right, and the standard 64px container gutters.
- Each stop shows its destination, days stepper, reorder control, and remove control. The summary shows total days, destination count, calculated pace, auto-save status, and **Request concierge**.

**Mobile — 390 × 844 reference**

- Use a 64px header and a single-column accordion. Each expanded stop contains its destination, days stepper, reorder control, and remove control; collapsed cards remain readable and touch-friendly.
- Place auto-save status above a sticky bottom summary showing total days, destination count, pace, and **Request concierge**. Respect safe-area insets and add bottom padding so the final card is never obscured.
- There is no separate review page, PDF action, sharing action, AI action, or sign-in control. Reduced-motion mode makes accordion and reorder updates immediate without losing the final state.

### Supporting routes

- **Destination detail `/destinations/[slug]`**: destination hero, overview, and its journey cards. Desktop uses an editorial two-column introduction; mobile stacks the same content. Journey counts remain derived.
- **Concierge `/concierge`**: a simple responsive form with name, email, destination/journey interest, and message. Use server-side validation and a database-backed demo inquiry. The success message must say the request was saved for review, not that an email or human response was sent.

## 5. Final MVP feature scope

### Included

- Four destinations and six seeded journeys with licensed, art-directed imagery.
- Server-rendered home, destination discovery, destination detail, and journey detail pages.
- Destination search plus Region and Style filters with URL state and an empty state.
- Journey galleries and day-by-day itinerary content.
- Interactive planner with add/remove/reorder/edit-days, totals, pace, and localStorage persistence.
- Demo concierge inquiry with server validation, database persistence, success/error states, and spam protection before public exposure.
- Metadata, sitemap, robots, responsive images, semantic HTML, and appropriate structured data.
- Explicit caching/revalidation for shareable public content; no caching of planner state or personal form submissions.
- Reduced-motion support, keyboard accessibility, Playwright coverage, CI, README, and a portfolio case study.

### Explicitly excluded from MVP

- Authentication, sign-in, accounts, and user dashboards.
- AI features, including “Refine with AI.”
- Payments, real bookings, availability, and price analysis.
- Maps, PostGIS, pgvector, Redis, Socket.IO, and real-time features.
- CMS, PDF export, social sharing, and a separate wishlist page.
- Real email delivery until a separate integration is approved.
- Docker as an application-runtime requirement. Testcontainers may be used only if isolated database tests require it.

## 6. Proposed Next.js project architecture

### Stack and rendering boundaries

- Next.js App Router, strict TypeScript, Tailwind CSS, and Motion.
- PostgreSQL with Prisma for destination, journey, itinerary-item, demo-inquiry, and inquiry-rate-limit data.
- Server Components for public content and data access. Client Components only for discovery controls, galleries, planner state, and the concierge form.
- Inquiry submission uses `POST /api/inquiries`, a Next.js route handler, so validation, atomic rate limiting, and standard HTTP error responses remain deployment-compatible.
- Prisma data access remains server-only. Simple reads do not require a separate REST API.
- URL search params own discovery filter state. localStorage owns planner state. No global state library is needed for MVP.
- Use static generation where content is known and server rendering where appropriate. Add Suspense only around real asynchronous sections; do not add artificial loading delays.
- Use `generateStaticParams` and `generateMetadata` where appropriate. Public content may be cached/revalidated; planner and inquiry data must not be cached as public content.
- Tailwind tokens map to the approved design tokens. Motion is the only animation library; GSAP is excluded.

### Proposed structure

```text
app/
  page.tsx
  destinations/
    page.tsx
    [slug]/page.tsx
  journeys/
    [slug]/page.tsx
  planner/
    page.tsx
  concierge/
    page.tsx
  api/
    inquiries/
      route.ts
  sitemap.ts
  robots.ts
  not-found.tsx
  error.tsx
components/
  site-header.tsx
  site-footer.tsx
  wordmark.tsx
  button.tsx
  destination-card.tsx
  journey-card.tsx
  gallery.tsx
  planner.tsx
  concierge-form.tsx
lib/
  data.ts
  validation.ts
  planner.ts
  rate-limit.ts
  content.ts
prisma/
  schema.prisma
  migrations/
  seed.ts
tests/
  unit/
  e2e/
public/images/
docs/
```

### Data model

- `Destination`: identity, slug, name, country, region, description, and image references.
- `Journey`: destination relation, slug, title, summary, duration, nights, style, images, and featured flag.
- `ItineraryItem`: journey relation, day number, title, description, and optional image.
- `ConciergeInquiry`: name, email, interest, message, status, and creation timestamp.
- `InquiryRateLimit`: unique rate-limit key, fixed-window start, attempt count, and expiry. Store only an HMAC-hashed client identifier, never the raw IP address.
- Planner stops are client-side state only: destination ID, position, and days. Validate stored data before use and apply the normative limits and pace rules in Section 3.

### Delivery and security

- Deploy to a Next.js-compatible host with managed PostgreSQL.
- Keep secrets in environment variables and provide `.env.example`; never commit credentials. The rate-limit HMAC secret is required in production.
- Validate concierge input in the route handler on the server. Retain honeypot protection and the database-backed rate limit described below before exposing the form publicly.
- Include image credits, seed instructions, test instructions, deployment notes, and architecture decision records in `docs/`.

### Deployment-compatible inquiry rate limiting

**MVP policy:** Allow **10 submission attempts per 15-minute fixed window per normalized client identifier**. Every `POST /api/inquiries` attempt consumes one attempt, including validation failures and honeypot submissions. Rejected requests never create an inquiry. A fixed window can permit a burst at a window boundary; that trade-off is accepted for this MVP and must be documented.

**Endpoint and responses:** The route handler returns JSON with `400` for validation errors, `201` for a saved demo inquiry, `429` with `Retry-After` for rate limiting, `503` for a temporary rate-limit/store failure, and a generic `500` for unexpected failures. The client must not automatically retry a rate-limited request. `Retry-After` is the number of seconds until the current fixed window ends.

**Client identity and privacy:** Obtain the client identifier only from the hosting platform’s trusted proxy metadata or another trusted deployment signal. Normalize it and store an HMAC-SHA256 hash keyed by `RATE_LIMIT_SECRET`, combined with the fixed-window start. Never trust a client-supplied forwarding header directly and never store the raw IP address. If the host cannot provide a trustworthy identifier, use its edge rate limiter or block the public deployment; do not silently substitute an in-memory or client-controlled key. Local development and tests use an explicit test identifier.

**Atomic storage:** Use the `InquiryRateLimit` PostgreSQL table with a unique key, fixed `windowStart`, attempt `count`, and fixed `expiresAt`. Consume an attempt with one atomic upsert/transaction; never use a read-then-write sequence or an in-memory counter. This keeps the limit consistent across multiple serverless instances without adding Redis. The window expiry does not move when later attempts are rejected. Clean up expired rows opportunistically or on a schedule after 24 hours.

**Request order:** Consume the rate-limit attempt first. If the limit is exceeded, return `429` without validating or inserting an inquiry. Otherwise parse and validate the body with Zod, apply the honeypot, and insert a valid inquiry. Honeypot submissions receive a generic response and create no inquiry. If the rate-limit store cannot complete the atomic operation, fail closed with a temporary error and do not insert an inquiry.

**Verification:** Use an injectable clock and rate-limit repository in unit tests. Cover the tenth allowed attempt, the eleventh rejected attempt, exact window rollover, validation failures counting toward the limit, concurrent requests across separate repository instances, database failure, and confirmation that raw IP addresses are not persisted. Tests may use a smaller test-only limit for speed, but production defaults must remain unchanged.

## 7. Implementation milestones and acceptance criteria

| Milestone | Deliverable | Acceptance criteria |
|---|---|---|
| **M1 — Design and content foundation** | Tokens, wordmark, navigation, buttons, canonical seed content, and image-credit manifest. | Independent design review approves the tokens and component specifications. All screens use the same wordmark/navigation and final homepage copy. Destination counts are derived and total six. No sign-in or AI controls appear. Every intended image has a license record. |
| **M2 — Data layer and public pages** | Prisma schema, migrations, seed, and server-rendered home/discovery/detail/journey pages. | Direct URLs render without client-only content. Metadata is present. Destination/journey data matches the canonical dataset. Final desktop/mobile homepage layouts match Section 4 and have no horizontal overflow. |
| **M3 — Discovery and planner** | URL-driven search/filters, empty state, and interactive planner with deterministic calculations. | Search and filters survive reload. Planner add/remove/reorder/edit-days works by keyboard. Pace thresholds, duration limits, duplicate rejection, and edge cases in Section 3 pass. Auto-save survives reload; invalid stored state recovers safely. Reduced-motion mode is honored. |
| **M4 — Concierge, SEO, and performance** | Validated inquiry route, atomic rate limiter, metadata, sitemap, robots, and optimized images. | Invalid submissions show accessible errors; valid submissions create one demo database record. Rate-limit boundaries and `429`/`Retry-After` behavior pass. No real-email claim is made. Public metadata, image behavior, licensing records, and performance budgets pass review. |
| **M5 — Release readiness** | CI, accessibility review, deployment documentation, attribution review, and portfolio case study. | Lint, typecheck, unit tests, production build, and critical Playwright flows pass. Automated and manual accessibility checks are complete. Reduced-motion, mobile sticky-action, rate-limit, and attribution checks pass. Deployment and test instructions are reproducible. |

## 8. Playwright testing strategy

### Environment and isolation

- Use a seeded, isolated test database and a deterministic `webServer` configuration.
- Reset or isolate database state between tests; do not run tests that share mutable inquiry records in parallel.
- Use unique inquiry emails and clean up created records where practical.
- Do not call real payment, booking, map, AI, or email services in tests.
- Capture screenshots and traces on failure.

### Required coverage

| Suite | Scenarios |
|---|---|
| **Brand and navigation** | Consistent single-line wordmark and navigation at desktop/mobile sizes; correct active state; no sign-in, account, AI, Journal, or unsupported navigation controls. |
| **Discovery** | Search by destination and country; Region and Style filters; URL params survive reload; direct links work; empty state and Clear filters work. |
| **Destination and journey detail** | Direct URL rendering; canonical names, counts, titles, and metadata; gallery keyboard operation; concierge CTA reaches the correct form. |
| **Planner** | Add/remove/reorder destinations; edit days; verify totals and exact pace thresholds; enforce 1–7 days per stop, 14 total days, and four stops; reject duplicates; test empty state, auto-save, invalid localStorage recovery, keyboard operation, and reduced-motion emulation. |
| **Planner unit tests** | Cover pace boundaries, duration/stop limits, reorder invariance, duplicate rejection, invalid persisted state, and storage-unavailable behavior with deterministic inputs. |
| **Concierge and rate limiting** | Required-field and format validation; valid submission creates exactly one demo record; tenth attempt is allowed and eleventh is rejected under the test policy; `429` includes `Retry-After`; window rollover, concurrent attempts, validation-attempt counting, and store failure are covered. Raw IP addresses are not persisted. |
| **Accessibility** | Automated axe checks on primary routes; manual keyboard review; visible focus; labelled controls; reduced-motion checks; contrast verification for text and controls. |
| **Responsive and SEO** | No horizontal overflow at 360, 390, 768, 1024, and 1440px; metadata on public routes; sitemap and robots are reachable; images have appropriate dimensions/alternatives. |
| **Assets and licensing** | Every deployed image has a manifest entry, an approved license, and any required attribution. AI-generated concept mockups are not deployed as real destination photography. |

### Browser and viewport matrix

- Required: Chromium at **1440 × 1000** and **390 × 844** for all critical flows.
- Required smoke coverage: WebKit at **390 × 844** for mobile navigation, planner, and concierge flows.
- Firefox may be added after the critical matrix is stable.
- Emulate `prefers-reduced-motion: reduce` and verify that content remains visible and usable without nonessential animation.

### CI definition of done

Run lint, typecheck, unit tests, production build, and Playwright in CI. The release is accepted only when all critical flows pass in the required browser/viewport matrix, there are no unexpected browser console errors, accessibility blockers are resolved, and the deployment instructions can be reproduced from the repository.

## 9. Image licensing and attribution requirements

### Asset approval

- The eight current mockups are **AI-generated concept art**. They are not approved for deployment as real destination photography.
- Final implementation must use assets whose license explicitly permits commercial portfolio use and the intended cropping/resizing. If ownership or permission is unclear, do not use the asset.
- If AI-generated imagery is used in the final product, obtain explicit product approval and disclose that it is generated concept imagery. Never present generated imagery as a photograph of a real destination or property.

### Required asset manifest

Create `docs/image-attributions.md` and keep one entry for every deployed image. Each entry must record:

- Workspace file path and the destination/journey it represents.
- Original source URL and creator/creator handle.
- License name and license URL, plus the date the license was reviewed.
- Exact attribution text required by the license.
- Crop, resize, or other modifications and whether the license permits them.
- Review/approval status and reviewer.

Do not treat a search-result thumbnail, social-media post, or image without a readable license as approved source material.

### Attribution and use

- Include asset credits in the README and portfolio case study. When a license requires public attribution, also include the required credit in the existing footer as an accessible **Image credits** disclosure listing creator, source, and license. This is a compliance requirement, not a new product feature or route.
- Preserve required attribution exactly. Crop or resize only when the license permits it, and do not imply that a creator or property endorses Aurel Voyages.
- Write descriptive alt text for informative images and use empty alt text for decorative images. Attribution belongs in the credits manifest/disclosure, not stuffed into alt text.
- Next.js image optimization does not remove licensing or attribution obligations.

### Release acceptance

Every deployed image must have a manifest entry, an approved license, and any required attribution. Missing or unclear licensing blocks release. AI-generated concept mockups must not be deployed as real destination photography.

## 10. Final review checklist

Before implementation, confirm:

1. The color, typography, spacing, navigation, wordmark, button tokens, and final homepage/planner specifications are approved.
2. The canonical six-journey dataset, derived counts, and deterministic planner limits/pace rules are approved.
3. Region/Style-only discovery filters and the supporting destination/concierge routes are approved, with no MVP scope change.
4. Planner state remains local-only, and concierge submission remains a demo database workflow using the route handler and atomic rate limiter.
5. The deployment-compatible rate-limit policy, trusted-identity handling, privacy constraints, and failure behavior are accepted.
6. Image licensing, manifest, attribution, and AI-concept disclosure requirements are accepted.
7. Reduced-motion, accessibility, testing, and release acceptance criteria are approved as release requirements.
