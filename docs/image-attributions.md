# Aurel Voyages — Image licensing and attribution manifest

**Reviewed:** 2026-12-31 · **Scope:** every image deployed in `public/images/` for M1.
**Machine-readable mirror:** `lib/image-manifest.ts` (unit tests verify exact coverage of `public/images/`, of all content-referenced images, and of this document).

## License summary

All seven deployed images are photographs from the **free Unsplash License** ([license](https://unsplash.com/license), [commercial use FAQ](https://help.unsplash.com/en/articles/5536150-content-partner-faq), reviewed 2026-12-31). The license grants an irrevocable, worldwide, non-exclusive copyright license to download, copy, modify, distribute and use the photos for commercial and non-commercial purposes without requiring attribution. Attribution is provided voluntarily and surfaced in the footer **Image credits** disclosure. No Unsplash+ (paid) assets are used.

**Concept mockups are not deployed:** `Aurel-Desktop.png`, `Aurel-Mobile.png` and `Aurel Voyages cinematic travel storyboard.png` are AI-generated concept references used only during design review. They are not presented as photography of real destinations.

## Deployed assets

### `/images/amalfi-hero-wide.jpg`

- **Represents:** Hero — Amalfi Coast / Positano at blue hour (desktop, wide crop)
- **Source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator:** Sebastian Leonhardt (@icarium_imagery)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by Sebastian Leonhardt on Unsplash"
- **Modifications:** Resized from 3000×2004 to 2000×1336, re-encoded JPEG quality 82 (mozjpeg); no content alteration. Cropping/resizing permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/amalfi-hero-portrait.jpg`

- **Represents:** Art-directed portrait hero — Amalfi Coast / Positano at blue hour (mobile)
- **Source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator:** Sebastian Leonhardt (@icarium_imagery)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by Sebastian Leonhardt on Unsplash"
- **Modifications:** Extracted 1200×2004 region at x=1450 from the original 3000×2004 file, resized to 1000×1670, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/amalfi-sunset.jpg`

- **Represents:** Amalfi Coast destination card / canonical featured journey
- **Source:** https://unsplash.com/photos/positano-town-on-amalfi-coast-8B8CkTxowmQ
- **Creator:** Khachik Simonian (@khachiksimonian)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by Khachik Simonian on Unsplash"
- **Modifications:** Resized from 3000×2000 to 1400×933, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/kyoto-pagoda.jpg`

- **Represents:** Kyoto destination card
- **Source:** https://unsplash.com/photos/pagoda-framed-by-blooming-cherry-blossom-trees-l1BqIhCxSpA
- **Creator:** insung yoon (@insungpandora)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by insung yoon on Unsplash"
- **Modifications:** Resized from 3000×4500 to 1000×1500, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/rajasthan-jaisalmer.jpg`

- **Represents:** Rajasthan destination card (Jaisalmer Fort)
- **Source:** https://unsplash.com/photos/brown-stone-castle-in-low-angle-photo-Aoanm0ux7jA
- **Creator:** Josephine Thomas (@jouzfine)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by Josephine Thomas on Unsplash"
- **Modifications:** Resized from 3000×2153 to 1400×1005, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/rajasthan-hawa-mahal.jpg`

- **Represents:** Rajasthan secondary editorial image (Hawa Mahal, Jaipur)
- **Source:** https://unsplash.com/photos/hawa-mahal-jaipur-india--s529_PPy1Y
- **Creator:** Luqman Hariz (@luqlife)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by Luqman Hariz on Unsplash"
- **Modifications:** Resized from 3000×4500 to 1000×1500, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

### `/images/cape-town-table-mountain.jpg`

- **Represents:** Cape Town destination card (Table Mountain)
- **Source:** https://unsplash.com/photos/aerial-view-of-table-mountain-and-cape-town-coast-2t-q7ONxb-w
- **Creator:** xandro Vandewalle (@xandrovandewalle)
- **License:** Unsplash License (free) — https://unsplash.com/license
- **License reviewed:** 2026-12-31
- **Required attribution:** Not required; voluntary credit: "Photo by xandro Vandewalle on Unsplash"
- **Modifications:** Resized from 3000×4546 to 1000×1515, JPEG quality 82 (mozjpeg). Permitted by the Unsplash License.
- **Status / reviewer:** Approved for M1 — implementation agent, 2026-12-31 (independent attribution review pending)

## Fonts (self-hosted)

Cormorant Garamond and Inter are distributed under the **SIL Open Font License 1.1** via `@fontsource/cormorant-garamond` and `@fontsource/inter` (v6.0.2). Subset `.woff2` files are copied into `src/fonts/` and loaded through `next/font/local`; no runtime font CDN is contacted.

## Attribution and use notes

- No photograph implies endorsement of Aurel Voyages by the creator, subject or property.
- Alt text describes the image informatively; attribution is kept in this manifest and the footer disclosure, not inserted into alt text.
- Next.js image optimization does not remove licensing or attribution obligations; every future deployed asset must be added here before release.
