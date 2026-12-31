# Aurel Voyages — Design and Motion Specification (M1)

**Status:** M1 cinematic design foundation, prepared for independent design review.
**Normative companion:** `docs/Aurel-Voyages-Design-and-Architecture-Handoff.md` (Revision 2), with exact changes vs. the previous handoff listed in its change log and diffable against `docs/handoff-baseline.md`.
**Token source of truth:** `lib/tokens.ts` and `app/globals.css` (`@theme`).

## Visual identity

Cinematic private-journey atelier: deep teal twilight, charcoal ink, generous ivory space, oversized editorial serif typography and champagne-gold detailing. No neon, glassmorphism, dashboard patterns, autoplay carousels or decorative animation for its own sake. The `AV | AUREL VOYAGES` monogram lockup is original.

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

Unit tests in `tests/unit/tokens.test.ts` verify every approved text pairing against WCAG 2.1 AA (≥ 4.5:1).

### Typography

Cormorant Garamond (300/400/500, roman + italic) for display; Inter (400/500/600) for body and UI. Self-hosted via `next/font/local` from `@fontsource` woff2 subsets (`src/fonts/`). No runtime font CDN.

| Role | Desktop | Mobile |
|---|---:|---:|
| Display (hero) | 88px / 0.94 | 46px / 0.98 |
| H1 | 64px / 1.04 | 38px / 1.08 |
| H2 | 44px / 1.08 | 32px / 1.12 |
| H3 | 26px / 1.2 | 22px / 1.25 |
| Body | 16px / 1.6 | 16px / 1.6 |
| Label | 12px uppercase, tracked 0.28em | same |

### Layout

4px base spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 96, 128); 1280px max container; gutters 64px desktop / 32px tablet / 20px mobile; 12-column desktop grid; 4px control radius, 12px card radius; 80px desktop header, 64px mobile header; primary controls 48px desktop / 52px mobile minimum height. Reference viewports 1440×1000 and 390×844; tested at 360, 390, 768, 1024, 1440px.

## Shared components (M1)

| Component | Responsibility |
|---|---|
| `Wordmark` | Single `AV` + hairline + `AUREL VOYAGES` lockup, `currentColor`, accessible home link |
| `SiteHeader` | Responsive inverse/default header, canonical three-link navigation, mobile drawer with Escape/focus handling |
| `Button` / `ButtonLink` | Primary, Inverse, Champagne, Secondary, Text link variants; focus/hover/active/disabled states |
| `Hero` | Art-directed `<picture>` (wide/portrait), tested scrim, eyebrow, staggered headline, CTAs, editorial caption |
| `DestinationCard` | Editorial photo, derived journey count, restrained hover zoom, focus-visible link |
| `JourneyCollection` | Asymmetric four-destination editorial layout with derived data |
| `FeaturedJourney` | Canonical featured journey strip and concierge invitation |
| `DesignSpecimens` | Visual token, typography, control and motion reference |
| `Reveal` | Motion scroll-reveal wrapper with CSS reduced-motion/no-JS fallback |
| `SiteFooter` | Brand note, demo-content disclosure and accessible Image credits disclosure |

## Motion choreography

Motion is implemented with **Motion (`motion/react`) and CSS only**. Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.

1. **Cinematic hero** — `heroDrift` CSS keyframes gently scale 1.02→1.07 and translate -1.2%/-0.6% over 18s alternate; static licensed poster is always present (`getImageProps` art-directed `<picture>`). Optional 8–12s seamless muted video loop is specified but **not implemented in M1** (see `docs/video-assets.md`).
2. **Typography** — `.hero-line` staggered headline reveal: 900ms opacity 0→1 and translateY 22px→0, 115ms line stagger, 160ms initial delay. `.hero-fade` reveals CTAs at 560ms.
3. **Scroll interactions** — `Reveal` uses `whileInView` (`once`, 14% threshold), 750ms, 24px rise, subtle stagger across asymmetric cards. Editorial section transitions use ivory/midnight band contrast and hairline rules.
4. **Cards** — `.destination-photo` scales to 1.045 over 600ms on hover/focus-within; buttons transition color in 200ms with a 4px arrow nudge.
5. **Journey details (planned M2)** — Day-by-day editorial storytelling with smooth, keyboard-accessible gallery transitions; no autoplay.
6. **Planner (planned M3)** — Smooth stop reordering, accordion transitions and animated summary updates; reduced-motion makes updates immediate without losing final state.

### Reduced motion and performance

- `@media (prefers-reduced-motion: reduce)` disables `heroDrift`, `headlineReveal`, menu animation, scroll reveals and hover zoom, leaving all elements in their final readable state with `opacity: 1` and `transform: none`.
- `<noscript>` styles ensure reveals remain visible without JavaScript; content and navigation are usable immediately.
- Hero images are optimized via `next/image` (`AVIF`/`WebP`), with one wide desktop crop and one portrait mobile crop of the same licensed photograph. Total deployed source imagery is ~1.7 MB; no video or third-party animation library is loaded.
- No horizontal overflow at tested breakpoints; Playwright verifies reduced-motion visibility and axe checks WCAG 2.1 A/AA.

## Visual evidence

Captured at 1440×1000 and 390×844 in `evidence/`: `desktop-hero.png`, `desktop-collection.png`, `desktop-full.png`, `mobile-hero.png`, `mobile-collection.png`, `mobile-menu.png`.
