/**
 * Deployed image licensing and attribution records.
 * Mirror of docs/image-attributions.md; unit tests verify coverage of public/images.
 *
 * The independent reviewer completed the visual and source/license review of all
 * seven deployed JPEGs on 2026-12-31, including the Basile Morin Wikimedia
 * Commons Kyoto photograph. Implementation-agent metadata and local-derivative
 * checks are recorded separately; they are not byte-for-byte upstream download
 * verification.
 */

export interface ImageCredit {
  path: string;
  represents: string;
  sourceUrl: string;
  sourceTitle?: string;
  location?: string;
  creator: string;
  creatorHandle: string;
  licenseName: string;
  licenseUrl: string;
  licenseReviewedAt: string;
  licenseStatus:
    | "unsplash-license-source-review-approved"
    | "cc-by-sa-4.0-source-record-verified";
  requiredAttribution: string;
  modifications: string;
  modificationPermitted: boolean | null;
  verificationMethod?: string;
  status: "implementation-verified";
  approvalStatus: "independent-review-approved";
  reviewer: string;
}

const unsplashLicense = {
  licenseName: "Unsplash License (free)",
  licenseUrl: "https://unsplash.com/license",
  licenseReviewedAt: "2026-12-31",
  licenseStatus: "unsplash-license-source-review-approved" as const,
  requiredAttribution: "Voluntary credit provided; independent source/license review approved.",
  modificationPermitted: true,
  status: "implementation-verified" as const,
  approvalStatus: "independent-review-approved" as const,
  reviewer: "Independent reviewer, 2026-12-31; visual/source-license review completed",
  verificationMethod:
    "Independent reviewer completed the visual and source/license review of this JPEG on 2026-12-31. Implementation-agent records cover available metadata and local derivatives only; no byte-for-byte upstream download verification is claimed.",
};

export const imageCredits: readonly ImageCredit[] = [
  {
    ...unsplashLicense,
    path: "/images/amalfi-hero-wide.jpg",
    represents: "Hero — Amalfi Coast / Positano at blue hour",
    location: "Positano, Amalfi Coast, Italy",
    sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
    creator: "Sebastian Leonhardt",
    creatorHandle: "@icarium_imagery",
    modifications: "Resized from 3000×2004 to 2000×1336, re-encoded JPEG quality 82 (mozjpeg); no content alteration.",
    verificationMethod:
      "Implementation agent reproduced this wide derivative byte-for-byte from the recorded local Positano source candidate; this verifies local derivative lineage only, not upstream bytes. The independent reviewer completed the visual and source/license review on 2026-12-31.",
  },
  {
    ...unsplashLicense,
    path: "/images/amalfi-hero-portrait.jpg",
    represents: "Art-directed portrait hero — Amalfi Coast / Positano at blue hour",
    location: "Positano, Amalfi Coast, Italy",
    sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
    creator: "Sebastian Leonhardt",
    creatorHandle: "@icarium_imagery",
    modifications: "Cropped from 3000×2004 at x=900 (1200×2004), resized to 1000×1670, JPEG quality 82 (mozjpeg).",
    verificationMethod:
      "The earlier flagged portrait was replaced. Implementation agent reproduced this centered portrait byte-for-byte from the recorded local Positano source candidate used for the wide hero; this verifies local derivative lineage only, not upstream bytes. The independent reviewer completed the visual and source/license review on 2026-12-31.",
  },
  {
    ...unsplashLicense,
    path: "/images/amalfi-sunset.jpg",
    represents: "Amalfi Coast destination card / canonical featured journey",
    location: "Positano, Amalfi Coast, Italy",
    sourceUrl: "https://unsplash.com/photos/positano-town-on-amalfi-coast-8B8CkTxowmQ",
    creator: "Khachik Simonian",
    creatorHandle: "@khachiksimonian",
    modifications: "Resized from 3000×2000 to 1400×933, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/kyoto-pagoda.jpg",
    represents: "Kyoto destination card — Yasaka Pagoda (Hokan-ji), Higashiyama-ku, Kyoto",
    sourceTitle: "Yasaka-dori early morning with street lanterns and the Tower of Yasaka (Hokan-ji Temple), Kyoto, Japan",
    location: "Yasaka-dōri, Higashiyama-ku, Kyoto, Japan",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg",
    creator: "Basile Morin",
    creatorHandle: "Wikimedia Commons user: Basile Morin",
    licenseName: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    licenseStatus: "cc-by-sa-4.0-source-record-verified",
    requiredAttribution:
      "Photo: Basile Morin / CC BY-SA 4.0 / Wikimedia Commons. Cropped, resized and converted; adapted image distributed under CC BY-SA 4.0.",
    modificationPermitted: true,
    modifications:
      "Repository derivative cropped/resized/converted to a 1200×1200 WebP; Aurel resized to 1000×1000 and re-encoded JPEG quality 82 (mozjpeg). No additional content alteration.",
    verificationMethod:
      "Independent reviewer visually matched the committed JPEG to Basile Morin’s Wikimedia Commons photograph and completed source/license review on 2026-12-31. The source record was checked from the Wikimedia metadata extract and GitHub repository README at commit 0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b; the recorded local WebP derivative SHA-256 is cf0f8bfc30cdf121c1414240a9a7025518aed6ba50bb96668ea9979f6b7552ef. These checks are not byte-for-byte upstream download verification.",
  },
  {
    ...unsplashLicense,
    path: "/images/rajasthan-jaisalmer.jpg",
    represents: "Rajasthan destination card — Jaisalmer Fort",
    location: "Jaisalmer, Rajasthan, India",
    sourceUrl: "https://unsplash.com/photos/brown-stone-castle-in-low-angle-photo-Aoanm0ux7jA",
    creator: "Josephine Thomas",
    creatorHandle: "@jouzfine",
    modifications: "Resized from 3000×2153 to 1400×1005, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/rajasthan-hawa-mahal.jpg",
    represents: "Rajasthan secondary editorial image — Hawa Mahal, Jaipur",
    location: "Jaipur, Rajasthan, India",
    sourceUrl: "https://unsplash.com/photos/hawa-mahal-jaipur-india--s529_PPy1Y",
    creator: "Luqman Hariz",
    creatorHandle: "@luqlife",
    modifications: "Resized from 3000×4500 to 1000×1500, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/cape-town-table-mountain.jpg",
    represents: "Cape Town destination card — Table Mountain",
    location: "Cape Town, South Africa",
    sourceUrl: "https://unsplash.com/photos/aerial-view-of-table-mountain-and-cape-town-coast-2t-q7ONxb-w",
    creator: "xandro Vandewalle",
    creatorHandle: "@xandrovandewalle",
    modifications: "Resized from 3000×4546 to 1000×1515, re-encoded JPEG quality 82 (mozjpeg).",
  },
] as const;
