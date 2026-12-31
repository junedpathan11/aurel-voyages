# Aurel Voyages — M1 verification record

**Review date:** 2026-12-31 (UTC)<br>
**Scope:** M1 correction package only. This is an implementation report, not independent design, licensing, or merge approval.

## Environment and reproducibility

| Item | Version / command |
|---|---|
| Node.js | `v22.22.3` |
| npm | `10.9.8` |
| Supported runtime | `>=20.19.0 <23`; `.nvmrc` selects `22` |
| Next.js | `15.5.31` |
| React / React DOM | `19.3.1` |
| Motion | `15.1.0` |
| TypeScript | `5.9.3` |
| Vitest | `5.1.2` |
| Playwright | `1.66.1` |
| Chromium used for browser checks | `158.0.8127.0` |
| axe-core Playwright integration | `4.14.1` |
| Tailwind CSS | `4.3.5` |

`package.json` and the lockfile root record the Node engine range. `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` reconciled the lockfile metadata. A subsequent clean `npm ci --no-audit --no-fund` completed successfully with **370 packages installed**. npm reported only the deprecation warning for the pinned `eslint@9.39.2`.

The sandbox could not download Playwright's browser from its CDN. Browser checks used the local Chromium binary and libraries through:

```bash
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/tmp/chrome-fetch/chrome \
PLAYWRIGHT_CHROMIUM_LIB_PATH=/tmp/chrome-fetch/libs/lib \
npm run test:e2e
```

Those variables are optional with a normal Playwright Chromium installation. No GitHub Actions workflow was run.

## Final local checks

| Check | Actual result |
|---|---|
| `npm run typecheck` | Passed; `tsc --noEmit` |
| `npm run lint` | Passed; `eslint .` |
| `npm run test` | **4 test files passed; 17/17 tests passed** |
| `npm run build` | Passed; Next.js compiled and statically generated `/`, `/_not-found`, and `/design-foundation` |
| `npm run test:e2e` | **28 tests discovered: 16 passed, 12 intentionally skipped, 0 failed** (47.5s) |
| Development smoke | Next.js dev server ready; desktop and mobile `/` returned **HTTP 200**, with no browser page errors or Next.js warnings in the final `localhost` smoke log |

The 12 Playwright skips are project-specific filters: desktop-only scenarios skip in the mobile project and mobile-only scenarios skip in the desktop project. They are not failed or silently omitted coverage. The relevant scenario runs in its intended project.

### Browser coverage

- Axe WCAG 2.0/2.1/2.2 A and AA tags on the homepage with the mobile menu closed, and on mobile with the menu open. Automated axe results were empty; this is not a claim of a complete manual WCAG audit.
- Keyboard Tab and Shift+Tab containment, programmatic focus escape recovery, Escape focus restoration, anchor-selection focus transfer, and no-JavaScript mobile navigation.
- Reduced-motion behavior, finite 4800ms hero drift, visible light-header focus indicators, and readable focusable content during reveals.
- Desktop and mobile hero `currentSrc`, successful image loading, eager/high-priority attributes, exactly one hero image request per page load, and actual element/document bounds.
- Full-viewport hero geometry and a bottom-edge drawer hit-test proving that the drawer is not clipped by the hero.
- Honest static-preview links and content, with no M2 routes or unrelated specimen CTAs.
- Opened footer credit disclosure verifies Basile Morin/CC BY-SA 4.0 attribution, the `https://creativecommons.org/licenses/by-sa/4.0/` license link, and the six candidate-pending labels on both viewports.
- Desktop evidence at **1440×1000 CSS pixels** and mobile evidence at **390×844 CSS pixels** (mobile PNGs are 780×1688 because device scale factor is 2).

### Development smoke details

The final smoke used `http://localhost:3001/` (the supported Next.js development origin). Desktop and mobile `/` both returned **HTTP 200**. Desktop selected `amalfi-hero-wide.jpg`; mobile selected `amalfi-hero-portrait.jpg`. Both hero images reported `complete: true`, positive natural dimensions, `loading="eager"`, and `fetchpriority="high"`. The Kyoto image loaded with the Yasaka alt text, and the opened footer disclosure contained Basile Morin/CC BY-SA 4.0, the CC BY-SA license link, plus the candidate-pending labels. No browser page errors, console warnings, or Next.js warnings were reported. The earlier viewport measurements remain desktop **1000px** and mobile **844px** at the hero bottom; the production suite separately checks the selected source and single hero request.

## Image and font provenance checks

The deployed files were reproduced from the reviewed local source candidates using the recorded crop/resize and JPEG quality 82 (mozjpeg) operations. The Kyoto JPEG was also reproduced byte-for-byte with `Buffer.equals` from its local WebP derivative. These checks verify local derivative lineage, **not upstream URL provenance, watermark freedom, or independent license approval**.

| Deployed file | SHA-256 |
|---|---|
| `public/images/amalfi-hero-wide.jpg` | `5433c049b2a6e05001f049cb1e3c779509aed5e720dc5770356b272b749a0c9b` |
| `public/images/amalfi-hero-portrait.jpg` | `a6bf4f87c20e3c1df962039ed1daea65d252b532684b8bcb190f1f1f11a40f1a` |
| `public/images/kyoto-pagoda.jpg` | `21c78817ceec96be7f9d330974004343b1aca78561f00a5e6ebb1f5ccf34acb2` |

- The earlier flagged Amalfi portrait was replaced. The current wide and centered portrait derivatives were reproduced from cached local candidate `po-2`; the intended `PkWac9CLWVA` source/creator metadata is search-index only and does not prove that URL supplied the bytes. A separate watermarked Dreamstime candidate in the ignored local `image-search/` review directory was inspected and excluded; it is not deployed.
- Kyoto now uses the Yasaka Pagoda derivative by **Basile Morin**, with an explicit **CC BY-SA 4.0** source record from the Wikimedia metadata extract and the GitHub repository README at commit `0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b`. The local 1200×1200 WebP derivative has SHA-256 `cf0f8bfc30cdf121c1414240a9a7025518aed6ba50bb96668ea9979f6b7552ef`; the deployed 1000×1000 JPEG retains the required credit, change notice and share-alike terms.
- Direct Unsplash source-page and JSON retrieval was unavailable in this sandbox, so the six Unsplash candidates remain **pending independent source/license approval**. Kyoto’s direct source page was also unavailable, but its explicit CC BY-SA source record is documented from the metadata extract and GitHub README; final independent review of the complete package remains pending. `lib/image-manifest.ts` and `docs/image-attributions.md` distinguish these states.
- Complete SIL OFL 1.1 texts and original copyright notices are present at `src/fonts/OFL-Cormorant-Garamond.txt` and `src/fonts/OFL-Inter.txt`; machine-readable font records are in `lib/font-manifest.ts`.

## Regenerated evidence

All captures were regenerated after the final layout, Kyoto asset, and credit corrections:

| File | Pixel dimensions | Purpose |
|---|---:|---|
| `evidence/desktop-hero.png` | 1440×1000 | Desktop cinematic hero |
| `evidence/desktop-collection.png` | 1440×1000 | Asymmetric destination collection |
| `evidence/desktop-full.png` | 1440×4745 | Full desktop page |
| `evidence/mobile-hero.png` | 780×1688 | Mobile hero at 2× scale |
| `evidence/mobile-collection.png` | 780×1688 | Mobile collection at 2× scale |
| `evidence/mobile-menu.png` | 780×1688 | Full-height mobile drawer at 2× scale |
| `evidence/mobile-full.png` | 780×10286 | Full mobile page at 2× scale |

## Limitations and review boundary

- Browser verification is **Chromium-only**. WebKit and Firefox remain for the later release-testing milestone.
- Automated axe checks and the scripted keyboard/no-JS/reduced-motion checks do not replace an independent manual accessibility review.
- Final independent design and attribution approval remains pending. The six Unsplash candidates are not release-cleared; Kyoto has a documented CC BY-SA source record but remains subject to final review. This package is prepared for independent review and is intentionally **not merged**.
- No production video playback, M2–M5 routes, database, planner, concierge API, CI workflow, or deployment configuration was added.
