# Aurel Voyages — Image and font provenance/attribution manifest

**Review date:** 2026-12-31 · **Scope:** every image deployed in `public/images/` and every self-hosted font in `src/fonts/` for M1.
**Machine-readable mirrors:** `lib/image-manifest.ts` and `lib/font-manifest.ts`.
**Review state:** six Unsplash entries are candidate metadata only; direct source-page/JSON retrieval was unavailable and independent source/license approval remains pending. The Kyoto entry is a CC BY-SA 4.0 source record verified from the Wikimedia metadata extract and an inspectable GitHub repository README. Final independent review remains pending for the complete package.

## Photography source and license summary

Six deployed photographs have **candidate Unsplash source URLs and free-license metadata**. Search-index results reviewed on 2026-12-31 described the [Unsplash License](https://unsplash.com/license) as permitting commercial and non-commercial use, copying, modification, distribution and cropping/resizing without mandatory attribution. Those statements are candidate metadata, not independently verified source-page or license approval. Credits are nevertheless provided voluntarily in the footer and in this manifest.

The Kyoto photograph is different: its source record explicitly identifies **Basile Morin**, Wikimedia Commons, and **CC BY-SA 4.0**. That license requires appropriate credit, a license link, and notice of changes; adaptations must be distributed under the same or a compatible license. The adapted Kyoto image is therefore distributed under **CC BY-SA 4.0**, and its credit/modification notice must remain with it. This is a source/license record verification, not a claim that final independent review has occurred.

The implementation agent checked available external metadata/search results and reproduced the amended local derivatives. Direct Unsplash page and JSON retrieval were unavailable in the sandbox. The AI-generated concept mockups are not deployed; a separate watermarked Dreamstime candidate was inspected and excluded. `implementation-verified` in the machine-readable manifest means those agent checks are recorded; it does **not** mean independent approval or license clearance for the six candidate records.

**Concept references are not deployed:** `Aurel-Desktop.png`, `Aurel-Mobile.png` and `Aurel Voyages cinematic travel storyboard.png` are AI-generated design references only. They are not presented as authentic destination photography.

## Deployed assets

### `/images/amalfi-hero-wide.jpg`

- **Represents / location:** Hero — Positano, Amalfi Coast, Italy (wide crop)
- **Candidate source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator metadata:** Sebastian Leonhardt (@icarium_imagery)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by Sebastian Leonhardt on Unsplash”
- **Modifications:** Resized from 3000×2004 to 2000×1336; JPEG quality 82 (mozjpeg); no content alteration.
- **Verification:** The implementation agent reproduced this file byte-for-byte from the reviewed local Positano source candidate and checked the external metadata for Sebastian Leonhardt and the free-license label. Direct source-page retrieval was unavailable; the local comparison does not prove that the candidate URL supplied the bytes.
- **Status:** Implementation-agent metadata/derivative check recorded; independent approval pending.

### `/images/amalfi-hero-portrait.jpg`

- **Represents / location:** Art-directed mobile hero — Positano, Amalfi Coast, Italy
- **Candidate source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator metadata:** Sebastian Leonhardt (@icarium_imagery)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by Sebastian Leonhardt on Unsplash”
- **Modifications:** Cropped a 1200×2004 region at x=900 from the 3000×2004 original, resized to 1000×1670; JPEG quality 82 (mozjpeg). The wider crop retains coastline and town context for mobile. The earlier flagged portrait derivative was removed.
- **Verification:** The implementation agent reproduced this centered portrait byte-for-byte from the same reviewed local Positano source candidate used for the wide hero. A separate watermarked Dreamstime search candidate was inspected and excluded; it is not deployed. The local comparison does not establish upstream URL provenance.
- **Status:** Implementation-agent metadata/derivative check recorded; independent approval pending.

### `/images/amalfi-sunset.jpg`

- **Represents / location:** Amalfi Coast destination card and canonical journey preview — Positano, Italy
- **Candidate source:** https://unsplash.com/photos/positano-town-on-amalfi-coast-8B8CkTxowmQ
- **Creator metadata:** Khachik Simonian (@khachiksimonian)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by Khachik Simonian on Unsplash”
- **Modifications:** Resized from 3000×2000 to 1400×933; JPEG quality 82 (mozjpeg).
- **Status:** Implementation-agent verification recorded; independent approval pending.

### `/images/kyoto-pagoda.jpg`

- **Represents / location:** Kyoto destination card — Yasaka Pagoda (Hokan-ji), Yasaka-dōri, Higashiyama-ku, Kyoto, Japan
- **Source title:** “Yasaka-dori early morning with street lanterns and the Tower of Yasaka (Hokan-ji Temple), Kyoto, Japan”
- **Original source:** https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg
- **Local derivative source:** `jatinverma04/Beyontrix-assignment` at commit `0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b`, `src/assets/images/kyoto/yasaka-pagoda.webp`
- **Repository derivative:** https://github.com/jatinverma04/Beyontrix-assignment/blob/0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b/src/assets/images/kyoto/yasaka-pagoda.webp
- **Creator:** Basile Morin (Wikimedia Commons user: Basile Morin)
- **License:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Required attribution and change notice:** “Photo: Basile Morin / CC BY-SA 4.0 / Wikimedia Commons. Cropped, resized and converted; adapted image distributed under CC BY-SA 4.0.”
- **Modifications:** The repository states that its photographs were cropped, resized and converted to WebP. Aurel downloaded that 1200×1200 WebP derivative, resized it to 1000×1000, and re-encoded JPEG quality 82 (mozjpeg); no additional content alteration was made.
- **Verification:** The Wikimedia metadata extract identifies Basile Morin as the copyright holder and states CC BY-SA 4.0, including attribution and share-alike conditions. The GitHub repository README independently lists the same source, creator and license. The downloaded WebP SHA-256 is `cf0f8bfc30cdf121c1414240a9a7025518aed6ba50bb96668ea9979f6b7552ef`. Direct source-page retrieval was unavailable in the sandbox; final independent review remains pending.
- **Status:** CC BY-SA 4.0 source/license record verified; independent final review pending. The adapted image remains CC BY-SA 4.0.

### `/images/rajasthan-jaisalmer.jpg`

- **Represents / location:** Rajasthan destination card — Jaisalmer Fort, Rajasthan, India
- **Candidate source:** https://unsplash.com/photos/brown-stone-castle-in-low-angle-photo-Aoanm0ux7jA
- **Creator metadata:** Josephine Thomas (@jouzfine)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by Josephine Thomas on Unsplash”
- **Modifications:** Resized from 3000×2153 to 1400×1005; JPEG quality 82 (mozjpeg).
- **Status:** Implementation-agent verification recorded; independent approval pending.

### `/images/rajasthan-hawa-mahal.jpg`

- **Represents / location:** Rajasthan secondary editorial image — Hawa Mahal, Jaipur, India
- **Candidate source:** https://unsplash.com/photos/hawa-mahal-jaipur-india--s529_PPy1Y
- **Creator metadata:** Luqman Hariz (@luqlife)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by Luqman Hariz on Unsplash”
- **Modifications:** Resized from 3000×4500 to 1000×1500; JPEG quality 82 (mozjpeg).
- **Status:** Implementation-agent verification recorded; independent approval pending.

### `/images/cape-town-table-mountain.jpg`

- **Represents / location:** Cape Town destination card — Table Mountain, Cape Town, South Africa
- **Candidate source:** https://unsplash.com/photos/aerial-view-of-table-mountain-and-cape-town-coast-2t-q7ONxb-w
- **Creator metadata:** xandro Vandewalle (@xandrovandewalle)
- **Candidate license metadata:** Unsplash License (free) — https://unsplash.com/license; direct source-page and independent license verification pending
- **Required attribution:** Pending independent source/license review; voluntary credit: “Photo by xandro Vandewalle on Unsplash”
- **Modifications:** Resized from 3000×4546 to 1000×1515; JPEG quality 82 (mozjpeg).
- **Status:** Implementation-agent verification recorded; independent approval pending.

## M1 correction provenance

- The earlier flagged Amalfi portrait was replaced. The deployed wide and centered portrait files were regenerated from the reviewed Positano source candidate and verified byte-for-byte against those recorded crop/resize operations. The separate watermarked Dreamstime candidate (`amalfi-coast-italy-dusk-cliff-villa-unsp-1.jpg` in the ignored local `image-search/` workspace) was inspected and is **not deployed**.
- The earlier Kyoto photograph and its unverified Unsplash source record were replaced with the Yasaka Pagoda derivative documented above. The new source, creator, license, local derivative hash and share-alike notice are explicit; the old Gojūnotō/Nathalie Lays candidate is not deployed.
- The ignored `image-search/` directory contains review candidates only and is not part of the application or deployed asset set. The seven files in `public/images/` are the complete deployed photography set.

## Fonts and complete license notices

Cormorant Garamond and Inter are self-hosted as unmodified woff2 subsets copied from `@fontsource/cormorant-garamond` and `@fontsource/inter` v6.0.2 and loaded through `next/font/local`; no runtime font CDN is used.

| Family | Original copyright notice | Complete license / notice file |
|---|---|---|
| Cormorant Garamond | Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant) | `src/fonts/OFL-Cormorant-Garamond.txt` |
| Inter | Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) | `src/fonts/OFL-Inter.txt` |

Both files contain the **complete SIL Open Font License Version 1.1 text**, including the preamble, definitions, permission and conditions, termination and disclaimer, together with the original copyright notice. The files were copied from the corresponding fontsource package license files. `lib/font-manifest.ts` records each family, package version, copyright notice, license path and deployed font file; `tests/unit/font-manifest.test.ts` checks the notices and files.

## Use notes

- No photograph implies endorsement by its creator, subject or property.
- Alt text describes the image informatively; attribution remains in this manifest and the footer disclosure.
- Next.js image optimization does not change licensing or attribution obligations. Every future deployed asset must be added to both the manifest and documentation before release.
- The Kyoto adaptation must retain its Basile Morin/CC BY-SA 4.0 credit, license link and change notice, and must remain under CC BY-SA 4.0 or a compatible license.
- The six Unsplash candidate records are not release clearance. Independent source/license review is required for those assets; implementation-agent verification is not a substitute for that review.
