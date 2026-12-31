# Aurel Voyages — M1 verification record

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
