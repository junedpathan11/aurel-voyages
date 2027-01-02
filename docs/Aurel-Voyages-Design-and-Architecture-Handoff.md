# Aurel Voyages — Design System & Architecture Handoff

**Status:** M1 (Revision 4, including the M1-06 navigation correction) was independently reviewed, approved and **merged** (PR #1; verified main SHA `25c5cc9a44b1833d2fa68fa4863351d0126a291c`). The independent reviewer completed the visual/source-license review of all seven JPEGs. **M2 was independently reviewed, approved and merged (PR #2; verified main SHA `40b7d4c8e0719831c1c75c47383ce108cfd0ef4c`), and M3 (Discovery and Planner) was merged through PR #3 at verified main SHA `b8dbf5764f5a3a2a77858f7f3a34b8f7c7d9628f`.** M4 (Concierge, SEO and performance) has a scoped correction candidate on the pinned M4 branch and awaits independent re-review; neither the original M4 implementation nor the correction is merged. M5, production video playback and public deployment remain deferred.

**M4 implementation supplement (2027-01-01):** the real `/concierge` form and dynamic `POST /api/inquiries` route reuse the existing Prisma inquiry/rate-limit models without schema or migration edits. The form preserves values on recoverable failures, prevents duplicate submission and explicitly reports only a demo inquiry saved for review. The API enforces bounded JSON/Zod validation, origin/media checks and generic safe errors. The normative limiter is 10 attempts per 15-minute fixed window per normalized trusted identity, consumed before parsing by an atomic PostgreSQL upsert with window-derived HMAC-SHA256 keys, accurate `Retry-After`, 24-hour cleanup and fail-closed identity/store handling. Local/test identity is explicitly isolated; production Vercel identity is used only with `VERCEL=1`. Navigation, homepage, journey and populated-planner CTAs now use `/concierge`; planner data remains browser-local and is never sent automatically. Configurable canonical/social metadata, structured data, sitemap, robots, security headers and indexing exclusions are included. Exact verification, laboratory performance results, limitations and screenshot paths are in `docs/verification.md`; the M3 temporary preview-anchor behavior is historical and superseded by this M4 route.

**M4 correction supplement (2027-01-01; awaiting independent re-review):** The correction preserves the approved concierge/design/photography, planner behavior, Prisma schema/migrations and M1–M3 functionality. M4-01 makes `E2E_DATABASE_URL` mandatory, reuses normalized M2 database identity and ownership guards, routes both build and Playwright through the isolated database, refuses foreign/unowned or normalized-equivalent targets (including loopback aliases), disables unverified server reuse, binds the test server/local identity to loopback, and cleans only registered synthetic inquiries and HMAC rows without dropping schemas or touching unrecognized records. The Prisma config selects the explicit E2E URL for an isolated child rather than inheriting a runtime `.env` URL. M4-02 defers first-invalid-field focus until pending clears and the committed control is enabled; held-400 desktop/mobile tests cover focus, enabled state, ARIA error associations, visibility, unobstructed geometry and every preserved value. Server-rendered/no-JS forms are inert with the JavaScript notice before controls, cannot POST, and retain public navigation; axe uses cumulative WCAG 2.0/2.1/2.2 A/AA tags. M4-03 rejects missing/weak/documented-placeholder secrets before E2E startup, leaves an empty generated-secret placeholder in `.env.example`, preserves Vercel trusted identity, refuses local/test identity on Vercel and non-loopback requests, and calculates `Retry-After` from the response-time injected clock against the original consumed window end. The 10-attempt/15-minute policy, atomic upsert, HMAC keys, cleanup and fail-closed behavior are unchanged; a 20-request HTTP regression produced exactly 10 HTTP 201/10 HTTP 429 responses, with integration checks confirming 10 inquiry rows and one limiter row at count 20. M4-04 removes `/design-foundation` from robots disallow while retaining noindex/sitemap exclusion and API restrictions, and omits filtered-discovery structured data. Final correction checks are typecheck/lint pass, **15 unit files/141 tests**, **2 PostgreSQL integration files/21 tests**, isolated build with **20 routes**, complete non-evidence Chromium **190 slots/171 passed/19 intentional skips/0 failed**, and affected M4 evidence **4 slots/2 passed/2 intentional skips**. Four final Lighthouse 13.9.1 laboratory runs scored 100 in every category; sanitized inspectable reports are in `docs/verification/lighthouse/`. WebKit/Firefox, genuine migration deploy in this sandbox, field CWV, manual accessibility review, deployment and CI remain unverified or deferred as documented. **Mandatory M5 gate:** the owner must supply and verify a valid public HTTPS `NEXT_PUBLIC_SITE_URL` origin before any public deployment; local HTTP fallback and placeholder origins are not sufficient.

**Historical M3 implementation supplement (merged via PR #3; superseded in part by M4, 2027-01-01):** M3 adds URL-driven destination discovery on `/destinations` (case-insensitive name/country search; Region and Style filters combined AND across facets and OR within a facet; URL search parameters as the single source of truth; honest empty state and Clear filters; style availability derived from database-backed journey relationships) and the interactive planner at `/planner` (pure deterministic rules in `lib/planner.ts`: max 4 destinations, 1–7 days per stop, max 14 total days, pace `Relaxed T >= 3N / Balanced 2N <= T < 3N / Active T < 2N / Not set`; keyboard Move up/Move down reordering; versioned `localStorage` persistence under `aurel-voyages:planner:v1` with catalog validation and safe recovery). No new dependencies, no database migration or seed changes. One documented temporary deviation from Section 4/7: the enabled planner **Request concierge** CTA links to `/#concierge-preview` for M3 (with explicit "inquiry submission is not available yet" copy) instead of the M4 `/concierge` route; the real concierge form activates in M4. Exact local verification results, evidence paths and limitations are recorded in the M3 section of `docs/verification.md`.

**Historical M2 review correction (2026-12-31; merged status is recorded above):** The M2 candidate (PR #2, head `8ebff90…`) received independent review with a STOP decision and findings M2-01…M2-05. A single scoped correction commit on the same branch addresses them without altering approved acceptance criteria or canonical content: reproducible setup (`db:setup`/`db:seed`/`db:reset` generate the Prisma client before importing the seed), a non-destructive transactional seed (unexpected data fails and rolls back; destructive reset exists only as the explicit `db:reset -- --confirm`), a strengthened detail-hero scrim verified by rendered contrast on all ten canonical detail pages, real-Tab keyboard/focus regressions for destination and journey cards, gallery controls and cross-page mobile navigation (with and without JavaScript), database-derived journey counts in all customer copy, de-implemented customer-facing copy, and complete full-page/focus visual evidence. Genuine `prisma migrate deploy` could not execute in the sandbox (Prisma schema-engine download unreachable) and is **not** claimed as passed; exact independent local verification commands and actual results are recorded in `docs/verification.md`. PR #2 remains unmerged pending re-review; M3 has not started.

**Revision scope:** Revision 2 updated the visual identity, color and typography tokens, wordmark, homepage composition, motion direction, and image/video asset policy to match the new premium desktop and mobile concepts. Revision 3 corrects motion accessibility, mobile keyboard/no-JS navigation, static preview interactions, responsive imagery, provenance records and verification coverage. Revision 4 reconciles resize/disclosure behavior, photography scrim contrast, Node 22.12+ metadata, and the reviewer’s completed visual/source-license approval of all seven JPEGs. The M1-06 correction below supersedes the earlier navigation focus-trap and focus-aware no-JS fallback descriptions. Canonical content, deterministic planner rules, discovery rules, rate-limit policy, MVP inclusion/exclusion, and the M2–M5 acceptance criteria are unchanged. See the **aggregate change log** and **Revision 3/4 correction logs** below for exact differences from the previously approved handoff (`docs/handoff-baseline.md`).

**Visual references:** `Aurel-Desktop.png`, `Aurel-Mobile.png` and `Aurel Voyages cinematic travel storyboard.png` are AI-generated concept references for composition and mood only — they are **not** deployed as destination photography. The inspiration sites (`phoenix-towers.vercel.app`, `signaturebyaspire.in`) inform cinematic presentation quality; the Aurel identity below is original. Where a concept or external reference conflicts with this document, this document is the source of truth.

## Change log against the previously approved handoff (Revisions 2–4)

| # | Section | Previously approved | Revised | Reason / impact |
|---|---|---|---|---|
| 1 | §1 Brand direction | Editorial travel journal; deep charcoal/ivory with subtle gold accents | Cinematic private-journey atelier; deep teal, charcoal, ivory and champagne gold; oversized editorial serif and full-bleed photography | Visual direction elevation requested by the owner; no feature-scope change. |
| 2 | §1 Color tokens | `ivory #F3EFE6`, `surface #E9E2D6`, `charcoal #20211F`, `muted #55554F`, `gold #A58A5B`, `gold-text #6B5530`, `error #8A3B32` | Adds `midnight #0B222B` and `deepTeal #102F3A`; `champagne #C8AE7D` replaces decorative gold on dark; `ivory #F6F2EA`, `sand #EAE3D6`, `charcoal #1C201F`, `muted #5B5A54`, `gold-text #7A6238`, `error #8A3B32` | Deeper teal hero palette with verified contrast: champagne on midnight 7.67:1, champagne on ivory 1.92:1 (decorative only), gold-text on ivory 5.18:1. |
| 3 | §1 Typography | Display 72/76 desktop, 44/48 mobile; H1 56/60; H2 32/36 | Display 88px / 1.02 desktop, 46px / 1.08 mobile; H1 64, H2 44, H3 26; italic serif emphasis for editorial phrases. Self-hosted via `next/font/local` from `@fontsource` packages | Matches oversized concept typography while keeping ascenders and descenders readable; still no runtime font CDN. |
| 4 | §1 & §4 Wordmark | Single-line uppercase serif `AUREL VOYAGES`, currentColor | Original `AV` hairline monogram + vertical rule + single-line tracked `AUREL VOYAGES` (currentColor), accessible name "Aurel Voyages — home" | Matches the refined monogram lockup in the concepts; one lockup across all surfaces. |
| 5 | §1 Navigation | Same three links; inverse treatment over photography; mobile menu button with same three links | Unchanged three links and inverse treatment; mobile menu specified as a midnight editorial drawer with large serif links, Escape-to-close and focus return | Interaction detail added; no new destinations or account/search controls. |
| 6 | §1 Buttons | Primary, Inverse, Secondary, Text link | Adds Champagne accent button (charcoal text, 7.69:1) and italic serif underlined concierge text link; 4px radius and 48/52px min heights unchanged | Matches concept CTA styling without breaking contrast rules. |
| 7 | §4 Final homepage specification | 80px header, ~720px hero, featured-journey strip only | Full-viewport cinematic Amalfi hero with art-directed wide/portrait crops of one reviewed asset (independent visual/source-license review completed), tested scrim, a decorative `Amalfi Coast, Italy` caption and one gold rule; asymmetric **The journey collection** section with four destinations; one static canonical journey preview; honest planner/concierge sections | Brings the homepage in line with the concepts while removing slide affordances, repeated copy and misleading links. |
| 8 | New §1.6 Motion direction | Restrained opacity/transform transitions 150–250ms; reduced motion honored | Adds the six planned interactions: optional 8–12s seamless hero video loop (deferred), one finite 4.8s camera drift, staggered typography, focus-safe scroll reveals, card zoom, journey detail storytelling/gallery, planner reorder/accordion/summary. Motion + CSS only | Documents owner's motion direction; M1 implements finite CSS drift, headline stagger, focus-safe reveals and card hover; no video playback or M2–M5 interactions yet. |
| 9 | New §9.2 Video assets | Not specified | Documents approved-source video licensing, optimization (muted, no audio, loop, poster fallback, reduced-motion, ≤6MB target) and the M1 limitation: no independently approved video is available, so the implementation-checked static poster is used | Honest asset policy; production video remains deferred pending independent asset approval. |
| 10 | §9 Asset approval | Eight concept mockups are AI-generated and not approved for deployment; no production imagery approved yet | That restriction on mockups is retained; M1 deploys seven local real-photograph assets: six independently reviewed Unsplash source/license records and one independently reviewed CC BY-SA 4.0 Kyoto source record, with records in `docs/image-attributions.md` and a footer Image credits disclosure | Replaces concept mockups with reviewed derivatives; the independent reviewer completed visual/source-license review of all seven JPEGs, while Kyoto’s attribution/share-alike notice remains explicit. Local derivative checks are not upstream-byte verification. |
| 11 | §7 M1 acceptance | Tokens, wordmark, navigation, buttons, seed content, image manifest | Adds typography, shared UI components, canonical content module, design/motion specs, automated unit/visual/accessibility tests, and desktop/mobile visual evidence at 1440×1000 and 390×844 | Reflects the authorized M1 deliverables under the new direction. |
| 12 | §5 Scope note | M1–M5 roadmap with M1 not yet implemented | Explicitly states that the current implementation authorization covers M1 only; M2–M5 and production video playback are not implemented | Prevents ambiguity during independent review. |

**Baseline for independent diff:** `docs/handoff-baseline.md` is the unmodified previously approved handoff. The table above records the final aggregate differences from that baseline.

## Revision 3 correction log

| # | Finding | Correction in this revision |
|---|---|---|
| 1 | Hero and drawer clipping at the viewport edge; mobile typography collision | The hero uses the full small-viewport height with a `100vh` fallback, image drift is clipped inside the picture frame, and the mobile drawer is fixed from below the 64px header to the viewport bottom. The overlaid header no longer leaves an ivory strip; portrait crop and display line heights (1.08 mobile / 1.02 desktop) were also corrected. A bottom-edge hit-test and refreshed screenshot guard the behavior. |
| 2 | Infinite 18s hero drift and hidden reveal states | Hero drift is one finite 4.8s move; CTA/menu content stays opaque, scroll reveals are transform-only, and reduced motion disables all nonessential animation/transition. |
| 3 | Mobile keyboard and no-JS navigation gaps | Native `<details>` disclosure provides no-JS navigation; JS adds first-link focus, Tab/Shift+Tab containment, Escape focus restoration and anchor focus transfer. Axe runs with the drawer open and closed. |
| 4 | Misleading preview links and mixed reviewer content | Destination cards are static, journey/concierge CTAs no longer target specimens, planner/concierge have honest static sections, and specimens live at `/design-foundation`. “Four destinations” replaces “Four regions”; slide indicators and repeated copy are removed. |
| 5 | `getImageProps()` and image verification | Intrinsic wide/portrait dimensions, eager/high-priority selected image, one-request browser assertions, `currentSrc`/load checks, and actual viewport-bound checks are implemented. |
| 6 | Kyoto provenance and font licenses | Kyoto is replaced with the Yasaka Pagoda derivative by Basile Morin, with a verified CC BY-SA 4.0 source record, required credit, change notice and share-alike terms. The six Unsplash source/license records and the Kyoto record have completed independent visual/source-license review. Complete OFL texts and original copyright notices are included for both fonts; their separate review status remains in the font manifest. |
| 7 | Verification and delivery evidence | Lockfile install, Node support, unit/browser/development/production checks, axe accessibility coverage, full mobile capture and `docs/verification.md` are added. No discretionary CI run or merge is performed. |

## Revision 4 correction log

| # | Finding | Correction in this revision |
|---|---|---|
| 1 | Mobile focus could remain trapped after the drawer was hidden by a desktop resize; closed/no-JS states exposed inconsistent dialog semantics | The drawer closes on the mobile-to-desktop breakpoint, focus moves to visible desktop navigation, Escape and summary dismissal restore a usable toggle, and dialog semantics apply only while the JS drawer is open. Native `<details>` remains the no-JS disclosure; a focus-aware target rule prevents its panel from covering anchor destinations and allows reopening. |
| 2 | Small champagne text over bright destination photography, especially Rajasthan, did not meet the intended contrast | Only the destination-card scrim was strengthened; the approved photographs and layout are unchanged. Rendered-pixel regressions check the label and metadata backgrounds at desktop and mobile sizes. |
| 3 | Runtime metadata allowed Node versions below Vitest 5.1.2’s Node 22.12 minimum | `package.json`, the lockfile root, `.nvmrc` and setup documentation now use Node `>=22.12.0 <23` / Node 22.12.0, with the tested Node 22.22.3 recorded separately. No dependency versions were changed. |
| 4 | Provenance records still described the reviewer-completed JPEG review as pending | The manifest, footer, attribution document, handoff, verification record and tests now record independent visual/source-license approval for all seven JPEGs, including Basile Morin’s Wikimedia Commons Kyoto photograph. Kyoto’s CC BY-SA 4.0 attribution, change notice and derivative licensing are preserved; local derivative checks are not represented as upstream-byte verification. |

## M1-06 navigation correction

| Finding | Correction in this candidate |
|---|---|
| The no-JS fixed fallback depended on `:target:focus`, while the JS drawer exposed modal dialog semantics and a focus trap. | The native `<details>` disclosure is non-modal with JavaScript: no dialog/`aria-modal` semantics or Tab containment. Escape and summary dismissal restore the visible toggle; outside focus or pointer interaction closes the fixed drawer, with outside-focus dismissal preserving the newly focused element; breakpoint resize still moves focus to desktop navigation. Without JavaScript, the open panel returns to normal flow rather than using a focus-dependent fixed overlay. Regressions cover Tab from the last mobile link to the hero CTA, outside pointer dismissal, anchor selection, destination hit tests, and subsequent footer controls. The JavaScript fixed drawer’s approved visual appearance is unchanged. |

## 1. Final design system

### Brand direction

Aurel Voyages should feel like a cinematic private-journey atelier: full-bleed destination photography, deep teal twilight, generous ivory space, oversized editorial serif typography and restrained champagne-gold detailing. It should not rely on neon effects, glassmorphism, generic dashboard patterns, autoplay carousels, or animation for its own sake. The identity is original; external references inform presentation quality only.

### Color tokens

| Token | Value | Approved use | Contrast / usage note |
|---|---|---|---|
| `midnight` | `#0B222B` | Cinematic hero base, dark bands, footer | Ivory on midnight ≈ 14.72:1; champagne on midnight ≈ 7.67:1. |
| `deepTeal` | `#102F3A` | Elevated dark surface | Ivory on deepTeal ≈ 12.62:1; champagne on deepTeal ≈ 6.58:1. |
| `ivory` | `#F6F2EA` | Primary page background; inverse button and text on dark | Charcoal on ivory ≈ 14.74:1. |
| `sand` | `#EAE3D6` | Subtle editorial cards and quiet bands | Charcoal on sand ≈ 12.90:1. |
| `charcoal` | `#1C201F` | Primary text, primary buttons, dark ink | Ivory on charcoal ≈ 14.74:1. |
| `muted` | `#5B5A54` | Secondary text on ivory | ≈ 6.20:1; do not use on photography. |
| `champagne` | `#C8AE7D` | Decorative rules, ornaments, accents on dark; accent button background with charcoal text | ≈ 7.67:1 on midnight and 7.69:1 with charcoal text. **≈ 1.92:1 on ivory — never use for text on ivory.** |
| `gold-text` | `#7A6238` | Accessible gold links/labels on ivory or sand | ≈ 5.18:1 on ivory and 4.53:1 on sand. Do not use on dark. |
| `error` | `#8A3B32` | Error text on ivory | ≈ 6.83:1 on ivory. |
| `white` | `#FFFFFF` | High-contrast text on dark surfaces | ≈ 16.43:1 on midnight. Photography requires a tested scrim. |

**Contrast rule:** Champagne `#C8AE7D` is decorative on ivory, not a text color there. White on champagne (≈ 2.14:1) is not approved for normal-size button text; use charcoal text on champagne buttons. All text over photography uses the tested charcoal/deep-teal scrim specified in §4.

### Typography

- **Display:** Cormorant Garamond, weights 300, 400 and 500, roman and italic. Italic is used for editorial emphasis (`art`, `collection.`, concierge links).
- **Body and UI:** Inter, weights 400, 500 and 600.
- **Fallbacks:** Georgia/serif for display; system sans-serif for UI.
- Fonts are self-hosted through `next/font/local` using files from `@fontsource` packages; no runtime font CDN is used.

| Role | Desktop reference | Mobile reference | Treatment |
|---|---:|---:|---|
| Display (hero) | 88px / 1.02 line height | 46px / 1.08 | Serif, slight negative tracking; ascenders/descenders separated |
| H1 | 64px / 1.04 | 38px / 1.08 | Serif |
| H2 | 44px / 1.08 | 32px / 1.12 | Serif |
| H3 | 26px / 1.2 | 22px / 1.25 | Serif |
| Body | 16px / 1.6 | 16px / 1.6 | Sans-serif; maximum 65ch for long copy |
| Small | 14px / 1.45 | 14px / 1.45 | Sans-serif |
| Label | 12px / 1.35 | 12px / 1.35 | Uppercase, tracked; never below 12px |
| Button | 15–16px / 24px | 15–16px / 24px | Sans-serif, medium weight |

Use one semantic H1 per page. Headings must follow document structure, not merely visual size. Form fields require visible labels; placeholders are not labels.

### Spacing and layout

- Base spacing unit: **4px**.
- Spacing scale: **4, 8, 12, 16, 24, 32, 48, 64, 96, 128px**.
- Container maximum width: **1280px**.
- Horizontal gutters: **64px desktop**, **32px tablet**, **20px mobile**.
- Grid: **12 columns desktop**, **8 columns tablet**, **4 columns mobile**.
- Grid gap: **24px desktop**, **16px mobile**.
- Card padding: **24px desktop**, **20px mobile**.
- Section spacing: **96px desktop**, **64–80px mobile** (editorial breathing room).
- Radii: **4px** for buttons and inputs; **12px** for cards. Do not mix pill and rectangular button treatments.
- Breakpoints: mobile below 768px; tablet 768–1023px; desktop 1024px and above.
- Reference viewports: **1440 × 1000 desktop** and **390 × 844 mobile**. Also test 360px, 768px, 1024px, and 1440px widths.
- No horizontal page scrolling. Sticky mobile actions must respect safe-area insets and must not cover the final content.

### Components

#### Wordmark and navigation

- Use one lockup everywhere: original **AV** hairline monogram, vertical hairline rule and single-line uppercase tracked **AUREL VOYAGES** wordmark, currentColor.
- Desktop navigation: **Destinations**, **Planner**, **Concierge** (12px uppercase tracked, champagne underline for active state).
- Mobile navigation: the same wordmark, a 44×44 native `<details>` disclosure and a midnight editorial drawer containing the same three destinations as large serif links. Without JavaScript, opening the disclosure places its panel in normal flow so anchor destinations and subsequent controls remain unobstructed after keyboard focus moves away. With JavaScript, it remains a non-modal disclosure: opening leaves focus on the summary, Tab/Shift+Tab follow normal order, and outside focus or pointer interaction closes the fixed drawer; outside-focus dismissal preserves the newly focused element. Escape or summary dismissal closes and restores a visible toggle, anchor selection closes and transfers focus to the target section, and a mobile-to-desktop resize closes the drawer and moves focus to visible desktop navigation. No dialog/modal semantics are applied. With JavaScript the panel retains its approved fixed appearance below the 64px header to the viewport bottom with internal scrolling; the no-JS open fallback is static and in normal flow.
- The default light header uses the gold-text focus outline; inverse/dark surfaces use ivory. The wordmark links to `/`. Remove Journal, Stories, Inspiration, Private Travel, My trips, global account/search controls, sign-in, and all AI actions.
- On photography, use the inverse navigation treatment with the tested deep-teal scrim.

#### Buttons and links

| Variant | Background | Text | Border | Approved use |
|---|---|---|---|---|
| Primary | Charcoal | Ivory | Charcoal | Main action on light surfaces |
| Inverse | Ivory | Charcoal | Ivory | Main action on imagery with a scrim |
| Champagne | Champagne | Charcoal | Champagne | Accent action on dark or light surfaces |
| Secondary | Transparent | Current color | Current color, 1px | Secondary action |
| Text link | Transparent | Current color | None | Inline or tertiary action; champagne or gold-text underline on hover/focus |

Buttons and inputs have a 4px radius, 48px minimum desktop height, and 52px minimum mobile height. Include visible hover, active, disabled, and focus states. Focus uses a 2px outline with 2px offset: `gold-text` on ivory or ivory on charcoal/midnight.

#### Cards, forms, galleries, and planner

- Destination cards use an editorial photographic treatment with a deep-teal scrim, index + region label, place/country name and derived journey count. Hover applies a slow, restrained image zoom (≤ 4.5%).
- Journey cards use the same title/metadata hierarchy as journey detail pages.
- Forms use visible labels, 4px-radius inputs, inline error text, and a server-validated success/error state.
- Galleries are keyboard accessible, have labelled controls, and never autoplay.
- Desktop planner: day timeline on the left and summary on the right.
- Mobile planner: single-column accordion cards with a sticky summary and concierge action.
- Motion is limited to restrained opacity/transform transitions of roughly 150–250ms for UI and ~900ms for editorial reveals. Interactive CTAs and menu content remain opaque; scroll reveals use transform only so focusable descendants are never hidden. Honor `prefers-reduced-motion: reduce`; remove nonessential movement and keep all content in its final, readable state.

### 1.6 Motion direction

Motion uses **Motion (`motion/react`) and CSS only**; GSAP and other animation libraries are excluded. Six planned interactions define the experience:

1. **Cinematic hero** — Optional seamless 8–12 second background video loop (production phase only), one finite 4.8-second cinematic camera drift, optimized static poster fallback, no autoplay audio.
2. **Typography** — Gentle staggered headline reveal using restrained opacity and transform (~900ms per line, 115ms stagger).
3. **Scroll interactions** — Elegant destination image reveals and subtle parallax where appropriate, with editorial transitions between sections.
4. **Cards** — Subtle image zoom on hover and smooth link/button transitions.
5. **Journey details** — Day-by-day editorial storytelling and smooth, keyboard-accessible gallery transitions (M2).
6. **Planner** — Smooth stop reordering, accordion transitions and animated summary updates (M3).

**M1 implementation state:** items 2, 3 (focus-safe image reveals), 4 and the finite static-poster hero drift are implemented; item 1's video playback and items 5–6 are designed and specified but not implemented at M1. Reduced-motion and mobile performance rules apply throughout: nonessential animation and transitions are disabled, all copy and CTAs remain usable immediately, native no-JS navigation remains available, and no focusable content is hidden by a reveal.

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
| **Home `/`** | See the final homepage specification below: cinematic hero, canonical journey preview, and consistent navigation/CTAs. | See the final homepage specification below: stacked hero and destination collection using the same copy and data. | M1 static preview uses `#destinations`, `#planner-preview` and `#concierge-preview`; canonical M2 routes remain deferred. No sign-in or AI action. |
| **Destinations `/destinations`** | Editorial H1 and subhead, search plus **Region** and **Style** filters above a two-column destination grid, with four canonical destination cards. | H1, full-width search, horizontally scrollable Region/Style chips, and single-column cards with large touch targets. | Filters use URL search params and survive reload. Include a useful empty state and Clear filters action. Season and budget filters are deferred. |
| **Journey detail `/journeys/[slug]`** | Cinematic hero, breadcrumb, canonical title/metadata, overview, day-by-day timeline, and a quiet concierge request card. | Stacked hero and content, with a large sticky **Request this journey** action and readable day cards. | Use the canonical Amalfi content where applicable. Gallery controls are keyboard accessible. No payment, availability, map, or booking claim. |
| **Planner `/planner`** | See the final planner specification below: two-column timeline and summary with auto-save. | See the final planner specification below: single-column accordion and sticky summary with auto-save. | Apply all deterministic rules in Section 3. No AI, PDF export, sharing, sign-in, separate review route, or server-side itinerary account. |

### Final homepage specification

**Shared content and brand**

- Use the single-line **AV | AUREL VOYAGES** wordmark and the navigation **Destinations**, **Planner**, **Concierge** on both breakpoints.
- Use the eyebrow **PRIVATE JOURNEYS** without a year, the headline **The art of going further.** with italic *art* and a final period, and the CTAs **Explore destinations** and **Speak with a concierge**.
- Feature **Amalfi, at your own pace** with metadata **7 days · 6 nights · Private villa · Small group**. Use the same title and metadata on desktop and mobile.
- Include **The journey collection** with the four canonical destinations in an asymmetric editorial layout, using derived journey counts.

**Desktop — 1440 × 1000 reference**

- Use an 80px inverse header overlaid on a full-bleed cinematic hero using the full viewport height (720px desktop minimum), followed by **The journey collection**, one canonical journey preview and honest static planner/concierge sections. The header and hero together fill the reference viewport without an unintended strip of the next section.
- Use a wide art-directed crop of the reviewed Amalfi hero asset with the tested deep-teal horizontal scrim behind left-aligned copy; use the 88px display style with 1.02 line height. The independent reviewer completed the visual/source-license review of this JPEG on 2026-12-31; local derivative checks are not upstream-byte verification.
- Use the inverse ivory primary button for **Explore destinations** and the italic serif underlined secondary link for **Speak with a concierge**, targeting the static in-page sections in M1.
- Place only the editorial caption **Amalfi Coast, Italy** and one fine gold rule at bottom right. There is no slide-position indicator or carousel affordance.

**Mobile — 390 × 844 reference**

- Use a 64px header overlaid on a stacked hero with a minimum height of `100svh` and a `100vh` fallback, so the header and hero together fill the viewport. Keep 20px gutters.
- Use the 46px display style with 1.08 line height, stacked full-width inverse primary CTA, and a separate italic serif secondary concierge link. Use a portrait art-directed crop of the **same reviewed hero asset** (1200×2004 region at x=900, resized to 1000×1670) with a strengthened vertical deep-teal scrim. Place the journey collection and static preview sections after the hero so they never cover the CTAs.
- Preserve safe-area spacing and do not introduce horizontal scrolling. Verify actual element bounds, not only clipped document overflow.

**Motion:** CSS keyframe staggered headline reveal and one finite 4.8s camera drift; transform-only scroll-triggered editorial reveals via Motion; restrained card hover zoom. Reduced-motion mode disables animations and transitions and leaves all copy and CTAs immediately readable. Native no-JS navigation and focus-safe reveals are required.

**M1 note:** The M1 implementation is a static design-foundation preview at `/` using in-page anchor navigation; canonical routes, database content and interactive flows arrive in M2–M5. Reviewer-only specimens are separated at `/design-foundation`.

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

- Four destinations and six seeded journeys with reviewed, art-directed imagery; the independent reviewer completed the visual/source-license review of all seven M1 JPEGs.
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

**Current implementation status:** M1, M2 and M3 are merged. M2 implements the Prisma/PostgreSQL data layer and server-rendered public routes; M3 adds discovery search/filters and the browser-local planner described in Sections 3–4. M4 implements the concierge form, dynamic inquiry API, atomic PostgreSQL rate limiting, canonical/social metadata, sitemap/robots, security headers and local performance verification on the pinned candidate branch, with the scoped correction awaiting independent re-review. Production video playback, CI workflows and deployment configuration remain deferred to M5.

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
  inquiry-validation.ts
  inquiry-handler.ts
  inquiry-repositories.ts
  planner.ts
  rate-limit.ts
  seo.ts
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

**Endpoint and responses:** The route handler returns JSON with `400` for malformed/invalid/origin-rejected submissions, `415` for a non-JSON media type, `201` for a generic saved-or-honeypot response, `429` with integer `Retry-After` for rate limiting, `503` for a temporary identity/rate-limit/store failure, and a generic `500` for unexpected failures. API responses are `no-store` and `noindex`. The client must not automatically retry a rate-limited request. `Retry-After` is the ceiling of the seconds until the current fixed window ends. Production origin checks use the configured public origin; only explicit local/test mode permits the `next start` request-Host fallback, and no forwarding header is trusted for origin or identity.

**Client identity and privacy:** Obtain the client identifier only from the hosting platform’s trusted proxy metadata or another trusted deployment signal. Normalize it and store an HMAC-SHA256 hash keyed by `RATE_LIMIT_SECRET`, combined with the fixed-window start. Never trust a client-supplied forwarding header directly and never store the raw IP address. If the host cannot provide a trustworthy identifier, use its edge rate limiter or block the public deployment; do not silently substitute an in-memory or client-controlled key. Local development and tests use an explicit test identifier.

**Atomic storage:** Use the `InquiryRateLimit` PostgreSQL table with a unique key, fixed `windowStart`, attempt `count`, and fixed `expiresAt`. Consume an attempt with one atomic upsert/transaction; never use a read-then-write sequence or an in-memory counter. This keeps the limit consistent across multiple serverless instances without adding Redis. The window expiry does not move when later attempts are rejected. Clean up expired rows opportunistically or on a schedule after 24 hours.

**Request order:** Consume the rate-limit attempt first. If the limit is exceeded, return `429` without validating or inserting an inquiry. Otherwise parse and validate the body with Zod, apply the honeypot, and insert a valid inquiry. Honeypot submissions receive a generic response and create no inquiry. If the rate-limit store cannot complete the atomic operation, fail closed with a temporary error and do not insert an inquiry.

**Verification:** Use an injectable clock and rate-limit repository in unit tests. Cover the tenth allowed attempt, the eleventh rejected attempt, exact window rollover, validation failures counting toward the limit, concurrent requests across separate repository instances, database failure, and confirmation that raw IP addresses are not persisted. Tests may use a smaller test-only limit for speed, but production defaults must remain unchanged.

## 7. Implementation milestones and acceptance criteria

| Milestone | Deliverable | Acceptance criteria |
|---|---|---|
| **M1 — Design and content foundation** | Premium tokens and self-hosted typography; responsive navigation and monogram wordmark; shared UI components; canonical four-destination / six-journey content module; image licensing and attribution manifest; design and motion specifications; unit, visual and accessibility tests; desktop (1440×1000) and mobile (390×844) visual evidence. | Independent review has approved the cinematic tokens, type scale, component specifications, visual evidence and canonical content foundation. Preview uses the same wordmark/navigation and final homepage copy. Destination counts are derived and total six. No sign-in or AI controls appear. Every deployed JPEG has a license record and completed independent visual/source-license review; final correction-candidate review remains pending. M2–M5 and production video playback are not implemented. |
| **M2 — Data layer and public pages** | Prisma schema, migrations, seed, and server-rendered home/discovery/detail/journey pages. | Direct URLs render without client-only content. Metadata is present. Destination/journey data matches the canonical dataset. Final desktop/mobile homepage layouts match Section 4 and have no horizontal overflow. **Merged via PR #2 (verified main SHA `40b7d4c8e0719831c1c75c47383ce108cfd0ef4c`);** see the M2 record and the independent migration evidence in `docs/verification.md`. |
| **M3 — Discovery and planner** | URL-driven search/filters, empty state, and interactive planner with deterministic calculations. | Search and filters survive reload. Planner add/remove/reorder/edit-days works by keyboard. Pace thresholds, duration limits, duplicate rejection, and edge cases in Section 3 pass. Auto-save survives reload; invalid stored state recovers safely. Reduced-motion mode is honored. **Merged via PR #3 at main SHA `b8dbf5764f5a3a2a77858f7f3a34b8f7c7d9628f`.** Its historical temporary `/#concierge-preview` CTA deviation is superseded by M4; original verification records remain preserved below. |
| **M4 — Concierge, SEO, and performance** | Validated inquiry route, atomic rate limiter, metadata, sitemap, robots, security headers and optimized images. | Invalid submissions show accessible errors and preserve values; valid submissions create one `RECEIVED` demo database record. Rate-limit boundaries, concurrent instances, `429`/`Retry-After`, cleanup and fail-closed behavior pass. No real-email claim is made. Public metadata, structured data, licensing records and local laboratory performance targets pass. **Scoped correction candidate on the pinned M4 branch; independent re-review pending, not merged.** Exact results and limitations are in `docs/verification.md`. |
| **M4.5A — Premium visuals and content** (branch `arena/c9d11ba5-aurel-voyages`, PR #5 open for independent review; **not merged**) | Detail heroes: the uniform full-frame wash was removed; desktop keeps a light text-side wash and mobile uses a lighter vertical scrim so the photograph stays visible (AA text contrast re-verified). Destination cards: a solid text panel under the photograph (not a gradient over the image); mobile frames are portrait so Rajasthan's fort is not hidden behind the panel. `/journeys` collection page from PostgreSQL with ItemList structured data, cross-links, and dedicated Playwright coverage. Cross-linked discovery (destinations, journeys, planner, concierge); concise "How it works" and planner preview on the homepage; editorial depth for 4 destinations and 6 journeys (travel seasons, highlights, signature experiences, journey characteristics, illustrative stays and activities) through one additive migration, with an allowlisted owned-database replay pinned by SHA-256. Focused Vitest component and unit tests. Loading boundaries were tried and **removed**; they are **not implemented**. | Customer-facing review wording removed; demo disclosure and image credits kept. No new photographs were added because none could be verified (see `docs/image-attributions.md`). Seasonal and factual copy is **not yet verified against official sources** (see `docs/editorial-sources.md`). `prisma migrate deploy` was **not executed** (schema engine blocked in the sandbox). Exact results, evidence and limitations are in `docs/verification.md` (M4.5A record). |
| **M4.5B — Planner, sharing and concierge context** | Planner and sharing improvements, and concierge context (M4.5 items 04–06). | **Not started.** Requires separate owner authorisation after M4.5A is reviewed and merged. |
| **M5 — Production release** | CI, accessibility review, deployment documentation, attribution review, public HTTPS `NEXT_PUBLIC_SITE_URL`, and portfolio case study. Explicit release gates carried from M4.5A: (1) every editorial claim in `docs/editorial-sources.md` verified against its official source; (2) `prisma migrate deploy` executed successfully against a real database; (3) fetched licence records before any new photograph is added. | Lint, typecheck, unit and component tests, PostgreSQL integration, production build and critical Playwright flows pass. Automated and manual accessibility checks are complete. Reduced-motion, mobile sticky-action, rate-limit, and attribution checks pass. Every editorial claim is verified against an official source. **Not started.** Before public deployment, the owner must provide and verify a valid public HTTPS `NEXT_PUBLIC_SITE_URL` origin; the local HTTP fallback and placeholder origins are not sufficient. |
| **M6 — Post-launch** | Items deferred from M4.5 and later: 8 destinations / 14 journeys, worldwide search, interactive maps, Adapt Journey into Planner, structured concierge persistence, extra filter facets, booking/payments/authentication, CMS, GSAP/Lenis/video, and public deployment. | **Not started.** Each item needs separate owner approval. GSAP, Lenis, scroll hijacking and video are not planned for the current site. |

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
| **Assets and licensing (release gate)** | Every deployed image has a manifest entry, an approved license, and any required attribution. The M1 photography gate is met by the independent reviewer’s completed visual/source-license review of all seven JPEGs; future assets still require review. AI-generated concept mockups are not deployed as real destination photography. |

### Browser and viewport matrix

- Required: Chromium at **1440 × 1000** and **390 × 844** for all critical flows.
- Required smoke coverage: WebKit at **390 × 844** for mobile navigation, planner, and concierge flows.
- Firefox may be added after the critical matrix is stable.
- **M4 limitation:** the WebKit 27.2 mobile smoke was attempted, but both Playwright download hosts were unreachable in this sandbox; no WebKit result is claimed. This remains a release-matrix gap, not a waived requirement.
- Emulate `prefers-reduced-motion: reduce` and verify that content remains visible and usable without nonessential animation.

### CI definition of done

Run lint, typecheck, unit tests, production build, and Playwright in CI. The release is accepted only when all critical flows pass in the required browser/viewport matrix, there are no unexpected browser console errors, accessibility blockers are resolved, and the deployment instructions can be reproduced from the repository.

## 9. Image licensing and attribution requirements

### Asset approval

- The attached concept mockups (`Aurel-Desktop.png`, `Aurel-Mobile.png`, storyboard) are **AI-generated concept art**. They are not approved for deployment as real destination photography.
- M1 deploys seven local real-photograph derivatives: **six independently reviewed Unsplash source/license records** and **one independently reviewed CC BY-SA 4.0 Kyoto source record**. The independent reviewer completed visual/source-license review of all seven JPEGs on 2026-12-31, including the Basile Morin Wikimedia Commons Kyoto photograph. Implementation-agent metadata, location and local-derivative checks were recorded separately and are not byte-for-byte upstream download verification. Kyoto retains Basile Morin’s required credit, license link, change notice and share-alike terms. Each has a record in `docs/image-attributions.md` and `lib/image-manifest.ts`, with an **Image credits** disclosure in the site footer. Complete OFL texts and original copyright notices for Cormorant Garamond and Inter are in `src/fonts/`; their separate review status remains in the font manifest.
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

Release gate for the M1 photography set: every deployed JPEG has a manifest entry, an approved license, any required attribution, and the independent reviewer’s completed visual/source-license approval. Missing or unclear licensing for a future asset blocks release. AI-generated concept mockups must not be deployed as real destination photography. This approval does not claim byte-for-byte upstream download verification.

### 9.2 Video assets — sourcing, licensing, optimization and fallback

The optional 8–12 second seamless hero video loop is **not implemented in M1**; the implementation-checked static Amalfi poster (`public/images/amalfi-hero-wide.jpg` / `amalfi-hero-portrait.jpg`) is used as a design preview instead with one finite 4.8s CSS drift. The poster JPEGs have completed independent visual/source-license review; the separate video asset remains unapproved and deferred.

When an approved video is sourced for production:

- **Sourcing and licensing:** Use only original client-produced footage, or stock footage whose license explicitly permits commercial web use, looping, and derivative trimming/compression (for example, Pexels Videos License or a purchased commercial license). Record source URL, creator, license name/URL, review date, exact required attribution and permitted modifications in `docs/image-attributions.md`. Never use unlicensed social-media clips or AI concept mockups as destination footage.
- **Optimization:** Target 8–12 seconds, seamless loop, 1920px wide H.264/AV1 MP4/WebM, muted by default with **no audio track**, `playsInline`, `preload="metadata"`, and a total transfer budget of ≤ 6 MB on a standard connection. Provide art-directed wide and portrait poster images and serve the video only where network conditions and device capability warrant it.
- **Fallback and accessibility:** Render the optimized static poster immediately; layer video only after it can play without blocking first paint. Disable video and camera drift under `prefers-reduced-motion: reduce` and on Save-Data / low-bandwidth clients. Never autoplay audio.
- **M1 limitation:** No independently approved, licensed video asset was available within the M1 sandbox. The implementation-checked static hero satisfies the visual direction only as a design preview; production video playback is deferred until a licensed asset is independently approved and its manifest entry is complete. The seven JPEGs have completed independent visual/source-license review; Kyoto’s CC BY-SA record and derivative notice are preserved.

## 10. Final review checklist

Before release, confirm:

1. The independent reviewer has approved the M1 visual direction and canonical content foundation. This Revision 4 correction candidate still requires final review and is not a merge approval.
2. The canonical six-journey dataset, derived counts, and deterministic planner limits/pace rules are preserved unchanged for review.
3. Region/Style-only discovery filters and the supporting destination/concierge routes remain future M2/M3 scope, with no MVP scope change.
4. Planner state remains local-only, and concierge submission remains a demo database workflow using the route handler and atomic rate limiter.
5. The deployment-compatible rate-limit policy, trusted-identity handling, privacy constraints, and failure behavior remain release requirements.
6. Image licensing, manifest, attribution, and AI-concept disclosure requirements are recorded; the independent reviewer completed visual/source-license review of all seven JPEGs. Font review status remains separate in `lib/font-manifest.ts`.
7. Reduced-motion, accessibility, testing, and release acceptance criteria remain requirements for final correction review; this revision does not claim that the correction candidate is approved for merging.
