/**
 * Deployed image licensing and attribution records.
 * Mirror of docs/image-attributions.md; unit tests verify coverage of public/images.
 *
 * All assets are free Unsplash License photographs (not Unsplash+ and not AI-generated
 * concept mockups). The Unsplash License permits commercial use, cropping and resizing
 * without mandatory attribution; credits are provided voluntarily and in the footer.
 */

export interface ImageCredit {
  path: string;
  represents: string;
  sourceUrl: string;
  creator: string;
  creatorHandle: string;
  licenseName: string;
  licenseUrl: string;
  licenseReviewedAt: string;
  requiredAttribution: string;
  modifications: string;
  modificationPermitted: boolean;
  status: "approved";
  reviewer: string;
}

const unsplashLicense = {
  licenseName: "Unsplash License (free)",
  licenseUrl: "https://unsplash.com/license",
  licenseReviewedAt: "2026-12-31",
  requiredAttribution: "Not required by the Unsplash License; voluntary credit provided.",
  modificationPermitted: true,
  status: "approved" as const,
  reviewer: "Implementation agent, 2026-12-31 (independent attribution review pending)",
};

export const imageCredits: readonly ImageCredit[] = [
  {
    ...unsplashLicense,
    path: "/images/amalfi-hero-wide.jpg",
    represents: "Hero — Amalfi Coast / Positano at blue hour",
    sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
    creator: "Sebastian Leonhardt",
    creatorHandle: "@icarium_imagery",
    modifications: "Resized from 3000×2004 to 2000×1336, re-encoded JPEG quality 82 (mozjpeg); no content alteration.",
  },
  {
    ...unsplashLicense,
    path: "/images/amalfi-hero-portrait.jpg",
    represents: "Art-directed portrait hero — Amalfi Coast / Positano at blue hour",
    sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
    creator: "Sebastian Leonhardt",
    creatorHandle: "@icarium_imagery",
    modifications: "Cropped from 3000×2004 at x=1450 (1200×2004), resized to 1000×1670, JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/amalfi-sunset.jpg",
    represents: "Amalfi Coast destination card / featured journey",
    sourceUrl: "https://unsplash.com/photos/positano-town-on-amalfi-coast-8B8CkTxowmQ",
    creator: "Khachik Simonian",
    creatorHandle: "@khachiksimonian",
    modifications: "Resized from 3000×2000 to 1400×933, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/kyoto-pagoda.jpg",
    represents: "Kyoto destination card",
    sourceUrl: "https://unsplash.com/photos/pagoda-framed-by-blooming-cherry-blossom-trees-l1BqIhCxSpA",
    creator: "insung yoon",
    creatorHandle: "@insungpandora",
    modifications: "Resized from 3000×4500 to 1000×1500, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/rajasthan-jaisalmer.jpg",
    represents: "Rajasthan destination card",
    sourceUrl: "https://unsplash.com/photos/brown-stone-castle-in-low-angle-photo-Aoanm0ux7jA",
    creator: "Josephine Thomas",
    creatorHandle: "@jouzfine",
    modifications: "Resized from 3000×2153 to 1400×1005, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/rajasthan-hawa-mahal.jpg",
    represents: "Rajasthan secondary editorial image (Hawa Mahal, Jaipur)",
    sourceUrl: "https://unsplash.com/photos/hawa-mahal-jaipur-india--s529_PPy1Y",
    creator: "Luqman Hariz",
    creatorHandle: "@luqlife",
    modifications: "Resized from 3000×4500 to 1000×1500, re-encoded JPEG quality 82 (mozjpeg).",
  },
  {
    ...unsplashLicense,
    path: "/images/cape-town-table-mountain.jpg",
    represents: "Cape Town destination card",
    sourceUrl: "https://unsplash.com/photos/aerial-view-of-table-mountain-and-cape-town-coast-2t-q7ONxb-w",
    creator: "xandro Vandewalle",
    creatorHandle: "@xandrovandewalle",
    modifications: "Resized from 3000×4546 to 1000×1515, re-encoded JPEG quality 82 (mozjpeg).",
  },
] as const;
