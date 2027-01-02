# Aurel Voyages — Image and font provenance/attribution manifest

**Review date:** 2026-12-31 · **Scope:** every image deployed in `public/images/` and every self-hosted font in `src/fonts/` for M1.
**Machine-readable mirrors:** `lib/image-manifest.ts` and `lib/font-manifest.ts`.
**Review state:** the independent reviewer completed the visual and source/license review of all **seven deployed JPEGs** on 2026-12-31, including visually matching Basile Morin’s Wikimedia Commons Kyoto photograph to its original source. This is reviewer approval, not a claim that the implementation agent performed byte-for-byte upstream download verification. Local derivative and metadata checks are recorded separately.

## Photography source and license summary

Six deployed photographs have source URLs and [Unsplash License](https://unsplash.com/license) records. The independent reviewer completed their visual and source/license review on 2026-12-31 and approved the intended cropping/resizing. Credits are provided voluntarily in the footer and in this manifest. Search metadata and pixel comparisons alone are not provenance proof; the reviewer’s completed review is distinct from the implementation agent’s local checks.

The Kyoto photograph is different: its source record explicitly identifies **Basile Morin**, Wikimedia Commons, and **CC BY-SA 4.0**. That license requires appropriate credit, a license link, and notice of changes; adaptations must be distributed under the same or a compatible license. The adapted Kyoto image is therefore distributed under **CC BY-SA 4.0**, and its credit/modification notice must remain with it. The independent reviewer visually matched the committed JPEG to Basile Morin’s original Wikimedia Commons photograph and completed the source/license review.

The implementation agent checked available metadata and reproduced the amended local derivatives. Those checks do not establish upstream URL provenance, watermark freedom, or license permission, and they are not byte-for-byte upstream download verification. The AI-generated concept mockups are not deployed; a separate watermarked Dreamstime candidate was inspected and excluded. `implementation-verified` in the machine-readable manifest means those local checks are recorded; `independent-review-approved` records the reviewer’s completed JPEG review.

**Concept references are not deployed:** `Aurel-Desktop.png`, `Aurel-Mobile.png` and `Aurel Voyages cinematic travel storyboard.png` are AI-generated design references only. They are not presented as authentic destination photography.

## Deployed assets

### `/images/amalfi-hero-wide.jpg`

- **Represents / location:** Hero — Positano, Amalfi Coast, Italy (wide crop)
- **Source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator:** Sebastian Leonhardt (@icarium_imagery)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by Sebastian Leonhardt on Unsplash”
- **Modifications:** Resized from 3000×2004 to 2000×1336; JPEG quality 82 (mozjpeg); no content alteration.
- **Verification:** The implementation agent reproduced this wide derivative byte-for-byte from the recorded local Positano source candidate. That verifies local derivative lineage only, not upstream bytes. The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review on 2026-12-31.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded. No byte-for-byte upstream download verification is claimed.

### `/images/amalfi-hero-portrait.jpg`

- **Represents / location:** Art-directed mobile hero — Positano, Amalfi Coast, Italy
- **Source:** https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA
- **Creator:** Sebastian Leonhardt (@icarium_imagery)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by Sebastian Leonhardt on Unsplash”
- **Modifications:** Cropped a 1200×2004 region at x=900 from the 3000×2004 original, resized to 1000×1670; JPEG quality 82 (mozjpeg). The wider crop retains coastline and town context for mobile. The earlier flagged portrait derivative was removed.
- **Verification:** The implementation agent reproduced this centered portrait byte-for-byte from the same recorded local Positano source candidate used for the wide hero. This is local derivative lineage only; the separate watermarked Dreamstime search candidate was inspected and excluded and is not deployed. The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded. No byte-for-byte upstream download verification is claimed.

### `/images/amalfi-sunset.jpg`

- **Represents / location:** Amalfi Coast destination card and canonical journey preview — Positano, Italy
- **Source:** https://unsplash.com/photos/positano-town-on-amalfi-coast-8B8CkTxowmQ
- **Creator:** Khachik Simonian (@khachiksimonian)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by Khachik Simonian on Unsplash”
- **Modifications:** Resized from 3000×2000 to 1400×933; JPEG quality 82 (mozjpeg).
- **Verification:** The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review on 2026-12-31. Implementation-agent metadata and local derivative checks are separate from that approval; no byte-for-byte upstream download verification is claimed.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded.

### `/images/kyoto-pagoda.jpg`

- **Represents / location:** Kyoto destination card — Yasaka Pagoda (Hokan-ji), Yasaka-dōri, Higashiyama-ku, Kyoto, Japan
- **Source title:** “Yasaka-dori early morning with street lanterns and the Tower of Yasaka (Hokan-ji Temple), Kyoto, Japan”
- **Original source:** https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg
- **Local derivative source:** `jatinverma04/Beyontrix-assignment` at commit `0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b`, `src/assets/images/kyoto/yasaka-pagoda.webp`
- **Repository derivative:** https://github.com/jatinverma04/Beyontrix-assignment/blob/0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b/src/assets/images/kyoto/yasaka-pagoda.webp
- **Creator:** Basile Morin (Wikimedia Commons user: Basile Morin)
- **License:** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **Required attribution and change notice:** “Photo: Basile Morin / CC BY-SA 4.0 / Wikimedia Commons. Cropped, resized and converted; adapted image distributed under CC BY-SA 4.0.”
- **Modifications:** The recorded repository derivative is a 1200×1200 WebP cropped, resized and converted from the source photograph. Aurel resized the local derivative to 1000×1000 and re-encoded JPEG quality 82 (mozjpeg); no additional content alteration was made. The adapted image remains CC BY-SA 4.0.
- **Verification:** The independent reviewer visually matched the committed JPEG to Basile Morin’s original Wikimedia Commons photograph and completed the source/license review on 2026-12-31. The source record identifies Basile Morin and CC BY-SA 4.0 in the Wikimedia metadata extract and the GitHub repository README at commit `0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b`. The recorded local WebP derivative SHA-256 is `cf0f8bfc30cdf121c1414240a9a7025518aed6ba50bb96668ea9979f6b7552ef`. These local records are **not byte-for-byte upstream download verification**.
- **Status:** Independent visual/source-license review approved; CC BY-SA 4.0 source record verified. The adapted image remains CC BY-SA 4.0 and must retain its credit, license link, change notice and share-alike terms.

### `/images/rajasthan-jaisalmer.jpg`

- **Represents / location:** Rajasthan destination card — Jaisalmer Fort, Rajasthan, India
- **Source:** https://unsplash.com/photos/brown-stone-castle-in-low-angle-photo-Aoanm0ux7jA
- **Creator:** Josephine Thomas (@jouzfine)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by Josephine Thomas on Unsplash”
- **Modifications:** Resized from 3000×2153 to 1400×1005; JPEG quality 82 (mozjpeg).
- **Verification:** The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review on 2026-12-31. Local metadata/derivative checks are separate; no byte-for-byte upstream download verification is claimed.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded.

### `/images/rajasthan-hawa-mahal.jpg`

- **Represents / location:** Rajasthan secondary editorial image — Hawa Mahal, Jaipur, India
- **Source:** https://unsplash.com/photos/hawa-mahal-jaipur-india--s529_PPy1Y
- **Creator:** Luqman Hariz (@luqlife)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by Luqman Hariz on Unsplash”
- **Modifications:** Resized from 3000×4500 to 1000×1500; JPEG quality 82 (mozjpeg).
- **Verification:** The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review on 2026-12-31. Local metadata/derivative checks are separate; no byte-for-byte upstream download verification is claimed.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded.

### `/images/cape-town-table-mountain.jpg`

- **Represents / location:** Cape Town destination card — Table Mountain, Cape Town, South Africa
- **Source:** https://unsplash.com/photos/aerial-view-of-table-mountain-and-cape-town-coast-2t-q7ONxb-w
- **Creator:** xandro Vandewalle (@xandrovandewalle)
- **License:** [Unsplash License (free)](https://unsplash.com/license); independent source/license review approved on 2026-12-31
- **Attribution:** Voluntary credit: “Photo by xandro Vandewalle on Unsplash”
- **Modifications:** Resized from 3000×4546 to 1000×1515; JPEG quality 82 (mozjpeg).
- **Verification:** The independent reviewer visually matched the committed JPEG to the original photograph and completed the source/license review on 2026-12-31. Local metadata/derivative checks are separate; no byte-for-byte upstream download verification is claimed.
- **Status:** Independent visual/source-license review approved; local implementation checks recorded.

## M1 correction provenance

- The earlier flagged Amalfi portrait was replaced. The deployed wide and centered portrait files were regenerated from the recorded local Positano source candidate and checked against those crop/resize operations. These are local derivative checks, not upstream-byte verification. The separate watermarked Dreamstime candidate (`amalfi-coast-italy-dusk-cliff-villa-unsp-1.jpg` in the ignored local `image-search/` workspace) was inspected and is **not deployed**.
- The earlier Kyoto photograph and its unverified Unsplash source record were replaced with the Yasaka Pagoda derivative by Basile Morin. The independent reviewer approved the visual and source/license match; the source URL, creator, CC BY-SA 4.0 license, local derivative hash, change notice and share-alike terms are explicit. The old Gojūnotō/Nathalie Lays candidate is not deployed.
- The ignored `image-search/` directory contains review candidates only and is not part of the application or deployed asset set. The seven files in `public/images/` are the complete deployed photography set, and all seven have completed independent visual/source-license review.

## Fonts and complete license notices

Cormorant Garamond and Inter are self-hosted as unmodified woff2 subsets copied from `@fontsource/cormorant-garamond` and `@fontsource/inter` v6.0.2 and loaded through `next/font/local`; no runtime font CDN is used.

| Family | Original copyright notice | Complete license / notice file |
|---|---|---|
| Cormorant Garamond | Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant) | `src/fonts/OFL-Cormorant-Garamond.txt` |
| Inter | Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) | `src/fonts/OFL-Inter.txt` |

Both files contain the **complete SIL Open Font License Version 1.1 text**, including the preamble, definitions, permission and conditions, termination and disclaimer, together with the original copyright notice. The files were copied from the corresponding fontsource package license files. `lib/font-manifest.ts` records each family, package version, copyright notice, license path and deployed font file; `tests/unit/font-manifest.test.ts` checks the notices and files.

The completed review of the seven JPEGs does not by itself constitute a separate font-license approval. The font records retain their existing `pending-independent-review` status in `lib/font-manifest.ts`; that status is intentionally separate from the photography approval.

## Use notes

- No photograph implies endorsement by its creator, subject or property.
- Alt text describes the image informatively; attribution remains in this manifest and the footer disclosure.
- Next.js image optimization does not change licensing or attribution obligations. Every future deployed asset must be added to both the manifest and documentation and receive the appropriate review before release.
- The Kyoto adaptation must retain its Basile Morin/CC BY-SA 4.0 credit, license link and change notice, and must remain under CC BY-SA 4.0 or a compatible license.
- The six Unsplash source/license records have completed independent review; local metadata or pixel comparisons alone are not a substitute for that review or for upstream-byte verification.
- Final review of this correction candidate remains a separate delivery step; the completed M1 visual direction, canonical content and JPEG review are not represented as a merge approval.

## M4.5A amendment (2027-01-02)

- **No new photographs were added in M4.5A.** Candidate sources could not be verified from the sandbox: Wikimedia Commons pages, the Unsplash licence page and Wikipedia could not be fetched, and image search returns thumbnails and file paths only, which are not licence records. Per the M4.5 rule, unverifiable assets are omitted and disclosed. The deployed image set therefore remains the seven JPEGs listed above, and `lib/image-manifest.ts` is unchanged in its asset list.
- **Footer credit wording.** The customer-facing footer credit line now reads "Voluntary credit provided." for the Unsplash photographs. The earlier sentence "independent source/license review approved" was internal review wording, so it was removed from the footer. The review records and dates remain in this document and in `lib/image-manifest.ts`.
- **Kyoto (CC BY-SA 4.0).** Unchanged. The footer keeps the creator (Basile Morin), the licence link, the Wikimedia Commons source, and the modification notice ("Cropped, resized and converted; adapted image distributed under CC BY-SA 4.0").
- **Photographs still to add.** Any future photograph needs a fetched source record with creator, licence text, attribution and modification notes before it is deployed. A candidate that cannot be verified is not used.
