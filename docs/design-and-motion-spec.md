# Aurel Voyages — Design and Motion Specification (M1)

**Status:** M1 was independently reviewed, approved and merged (PR #1, verified main SHA `25c5cc9a44b1833d2fa68fa4863351d0126a291c`); the M1 visual direction and seven-JPEG review are complete. M2 (data layer and public pages) is implemented in the current candidate and awaits independent review; it is not merged.
**Normative companion:** `docs/Aurel-Voyages-Design-and-Architecture-Handoff.md` (Revision 3), with changes against the previously approved baseline in `docs/handoff-baseline.md`.
**Token source of truth:** `lib/tokens.ts` and `app/globals.css` (`@theme`).

## Visual identity

Cinematic private-journey atelier: deep teal twilight, charcoal ink, generous ivory space, oversized editorial serif typography and restrained champagne-gold detailing. No neon, glassmorphism, dashboard patterns, autoplay carousels or decorative animation for its own sake. The `AV | AUREL VOYAGES` monogram lockup is original; AI-generated concept images are not deployed as destination photography.

### Palette and contrast

| Token | Hex | Approved use | Ratio |
|---|---|---|---:|
| `midnight` | `#0B222B` | Hero base, dark bands, footer | ivory on midnight 14.72:1 |
| `deepTeal` | `#102F3A` | Elevated dark surface | ivory 12.62:1 |
| `ivory` | `#F6F2EA` | Light page surface; inverse buttons | charcoal 14.74:1 |
| `sand` | `#EAE3D6` | Quiet editorial band | charcoal 12.90:1 |
| `charcoal` | `#1C201F` | Primary ink and buttons | — |
| `muted` | `#5B5A54` | Secondary text on ivory | 6.20:1 |
| `champagne` | `#C8AE7D` | Decorative rules, dark accents, button bg | 7.67:1 on midnight; **1.92:1 on ivory (decorative only)** |
| `gold-text` | `#7A6238` | Gold text/links on ivory or sand | 5.18:1 on ivory; 4.53:1 on sand |
| `error` | `#8A3B32` | Error text on ivory | 6.83:1 |
| `white` | `#FFFFFF` | High-contrast text on dark | 16.43:1 on midnight |

Unit tests in `tests/unit/tokens.test.ts` verify every approved text pairing against WCAG AA (≥ 4.5:1). Photography uses a tested deep-teal scrim; champagne is not used for text on ivory.

### Typography

Cormorant Garamond (300/400/500, roman + italic) for display; Inter (400/500/600) for body and UI. Self-hosted via `next/font/local` from `@fontsource` woff2 subsets (`src/fonts/`). Complete OFL 1.1 texts and original copyright notices are in `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt`; machine-readable records are in `lib/font-manifest.ts`.

| Role | Desktop | Mobile |
|---|---:|---:|
| Display (hero) | 88px / 1.02 | 46px / 1.08 |
| H1 | 64px / 1.04 | 38px / 1.08 |
| H2 | 44px / 1.08 | 32px / 1.12 |
| H3 | 26px / 1.2 | 22px / 1.25 |
| Body | 16px / 1.6 | 16px / 1.6 |
| Label | 12px uppercase, tracked 0.28em | same |

The hero uses a larger responsive clamp while preserving the same line-height safety. Ascenders and descenders have explicit separation rather than the previous tight 0.93–0.98 line heights.

### Layout

4px base spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128); 1280px max container; gutters 64px desktop / 32px tablet / 20px mobile; 12-column desktop grid; 4px control radius, 12px card radius; 80px desktop header, 64px mobile header; primary controls 48px desktop / 52px mobile minimum height. Reference viewports are 1440×1000 and 390×844; tests also cover 360, 768 and 1024px. The overlaid header and hero together use the full viewport height, with a 720px desktop minimum and `100vh` fallback before `100svh`.

## Shared components and preview boundaries (M1, updated for M2)

| Component / route | Responsibility |
|---|---|
| `Wordmark` | Single `AV` + hairline + `AUREL VOYAGES` lockup, `currentColor`, accessible home link |
| `SiteHeader` | Responsive inverse/default header; native `<details>` mobile disclosure with a no-JS normal-flow fallback and non-modal JS behavior |
| `Button` / `ButtonLink` | Primary, Inverse, Champagne, Secondary and Text variants with visible focus states |
| `Hero` | Art-directed `<picture>`, intrinsic `getImageProps()` dimensions, eager/high-priority selected hero, tested scrim and finite motion |
| `DestinationCard` | Editorial photo and derived journey count; M1 cards are static, not misleading links |
| `JourneyCollection` | Asymmetric four-destination layout; **four destinations**, six canonical journeys |
| `FeaturedJourney` | One canonical Amalfi preview with an honest M2 detail-state note; no journey CTA to specimens |
| `PreviewSections` | Planner preview linking to the functional M3 planner, and concierge (M4) preview destination for in-page navigation |
| `DesignSpecimens` at `/design-foundation` | Reviewer-only token, type, control and motion reference, separate from `/` |
| `Reveal` | Transform-only Motion scroll reveal; opacity stays 1 so focusable descendants remain visible |
| `SiteFooter` | Brand note, demo-content disclosure and accessible Image credits disclosure |

The homepage does not contain the design-specimen section. The reviewer route is not a customer route. As of M2 the homepage destination cards and featured journey use functional database-backed routes (`/destinations`, `/destinations/[slug]`, `/journeys/[slug]`); the planner is the functional M3 route `/planner` (the `/#planner-preview` anchor is preserved and links to it), while concierge remains the honest homepage preview anchor `/#concierge-preview` until M4; no `/concierge` route is introduced in M3.

## Motion choreography

Motion is implemented with **Motion (`motion/react`) and CSS only**. Easing: `cubic-bezier(0.22, 1, 0.36, 1)`. No GSAP, Lenis, video playback or additional animation dependency is introduced.

1. **Cinematic hero** — `heroDrift` runs **once for 4800ms**, scaling 1.02→1.045 and translating -0.6%/-0.3%; it is not infinite. The implementation-checked static poster remains present (`getImageProps` art-directed `<picture>`); its JPEG has completed independent visual/source-license review. Optional 8–12s seamless muted video is specified but **not implemented in M1** (`docs/video-assets.md`).
2. **Typography** — `.hero-line` staggered noninteractive headline reveal: 900ms opacity 0→1 and translateY 22px→0, 115ms line stagger, 160ms initial delay.
3. **Scroll interactions** — `Reveal` uses `whileInView` (`once`, 8% threshold), 650ms and a 20px rise. Opacity remains 1 throughout, so links and other focusable descendants are never hidden while waiting for reveal. Editorial section transitions use ivory/midnight bands and hairline rules rather than hidden content.
4. **Navigation and cards** — menu entrance is a 220ms transform-only reveal; UI color transitions are 200ms; card image zoom is at most 1.045 over 600ms. The mobile drawer is a non-modal native disclosure with JS and a normal-flow native fallback without JS. With JS it retains the approved fixed appearance below the 64px header to the viewport bottom with internal scrolling.
5. **Journey details (M2)** — Day-by-day editorial storytelling and keyboard-accessible gallery transitions; no autoplay. Implemented in M2 with the ordered itinerary timeline and shared `Gallery` component (buttons, arrow keys, thumbnails, polite live counter; plain captioned figure for single-image journeys).
6. **Planner (M3, implemented)** — Keyboard stop reordering (Move up/Move down), mobile accordion stops with a sticky summary, deterministic pace/duration rules, and versioned browser persistence; reduced motion is honored and touch/keyboard targets stay large.

### Reduced motion, keyboard and performance

- `@media (prefers-reduced-motion: reduce)` disables animations and transitions, smooth scrolling, camera drift, reveals and hover zoom, leaving all elements in their final readable state (`opacity: 1`, `transform: none`).
- Interactive CTAs and menu content do not use opacity-hidden entrance states. `<noscript>` styles provide the same final readable state without JavaScript.
- The mobile `<details>` disclosure works without JavaScript, with its open panel in normal flow so anchor destinations and subsequent controls remain unobstructed after keyboard focus moves away. With JS, opening leaves focus on the summary; Tab and Shift+Tab follow normal order, and outside focus or pointer interaction closes the fixed drawer (outside-focus dismissal preserves the newly focused element); Escape closes and restores the toggle; anchor selection closes and transfers focus to the target section.
- The default light header uses the gold-text focus outline; inverse/dark surfaces use ivory. Axe checks WCAG 2.1/2.2 A/AA with the menu both closed and open.
- Hero images have intrinsic dimensions, `loading="eager"` and `fetchPriority="high"` on the single selected image. Browser tests assert desktop `currentSrc` contains the wide asset, mobile contains the portrait asset, `complete`/natural dimensions are successful, and exactly one hero image request occurs.
- Responsive tests inspect actual element/control bounds as well as document overflow, so `overflow: clip` cannot conceal clipped content. Hero geometry must reach the viewport bottom; a drawer hit-test at the bottom edge must hit the drawer rather than the page underneath. Evidence includes desktop and mobile hero, collection, menu and full-page captures.

## Visual evidence and verification

Captured at 1440×1000 and 390×844 in `evidence/`: `desktop-hero.png`, `desktop-collection.png`, `desktop-full.png`, `mobile-hero.png`, `mobile-collection.png`, `mobile-menu.png`, and `mobile-full.png`.

Final command output, environment versions, test counts and limitations are recorded in `docs/verification.md`.
