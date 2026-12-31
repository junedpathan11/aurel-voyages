/**
 * Canonical M1 demo content for Aurel Voyages.
 * All places, journeys and descriptions are illustrative portfolio demo content:
 * no availability, pricing, reviews or real concierge responses are implied.
 */

export type Region = "Asia" | "Europe" | "Africa";
export type JourneyStyle = "Culture" | "Coastal" | "Heritage" | "Wellness" | "Nature";

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  /** Short editorial line used on collection and discovery cards. */
  tagline: string;
  image: string;
  imageAlt: string;
  /** Optional secondary editorial image for future detail pages. */
  secondaryImage?: string;
}

export interface Journey {
  id: string;
  slug: string;
  destinationId: string;
  title: string;
  summary: string;
  durationDays: number;
  nights: number;
  style: JourneyStyle;
  featured?: boolean;
  /** Exact canonical metadata string used where the featured journey is displayed. */
  featuredMetadata?: string;
}

export const destinations: readonly Destination[] = [
  {
    id: "kyoto",
    slug: "kyoto",
    name: "Kyoto",
    country: "Japan",
    region: "Asia",
    tagline: "Quiet temples, cedar gardens and the slow choreography of old lanes.",
    image: "/images/kyoto-pagoda.jpg",
    imageAlt: "The five-storey Yasaka Pagoda rising above a quiet stone street lined with wooden houses and lanterns in Higashiyama, Kyoto, Japan",
  },
  {
    id: "rajasthan",
    slug: "rajasthan",
    name: "Rajasthan",
    country: "India",
    region: "Asia",
    tagline: "Sandstone courtyards, desert light and studied hospitality.",
    image: "/images/rajasthan-jaisalmer.jpg",
    imageAlt: "The golden sandstone ramparts of Jaisalmer Fort rising against a soft evening sky in Rajasthan",
    secondaryImage: "/images/rajasthan-hawa-mahal.jpg",
  },
  {
    id: "amalfi-coast",
    slug: "amalfi-coast",
    name: "Amalfi Coast",
    country: "Italy",
    region: "Europe",
    tagline: "Cliffside terraces, lemon groves and the Tyrrhenian Sea at dusk.",
    image: "/images/amalfi-sunset.jpg",
    imageAlt: "Positano's cliffside houses glowing in low sunset light above the Amalfi Coast",
  },
  {
    id: "cape-town",
    slug: "cape-town",
    name: "Cape Town",
    country: "South Africa",
    region: "Africa",
    tagline: "Mountain, ocean and vineyard in a single unhurried sweep.",
    image: "/images/cape-town-table-mountain.jpg",
    imageAlt: "Table Mountain with cloud spilling over its ridge above the dark Atlantic coastline",
  },
] as const;

export const journeys: readonly Journey[] = [
  {
    id: "kyoto-in-stillness",
    slug: "kyoto-in-stillness",
    destinationId: "kyoto",
    title: "Kyoto, in stillness",
    summary: "Private temple mornings, quiet gardens and the discipline of a slower pace.",
    durationDays: 4,
    nights: 3,
    style: "Culture",
  },
  {
    id: "kyoto-and-the-kansai-coast",
    slug: "kyoto-and-the-kansai-coast",
    destinationId: "kyoto",
    title: "Kyoto & the Kansai coast",
    summary: "From temple lanes to the sea, with unhurried transfers along the coast.",
    durationDays: 6,
    nights: 5,
    style: "Coastal",
  },
  {
    id: "rajasthan-in-color",
    slug: "rajasthan-in-color",
    destinationId: "rajasthan",
    title: "Rajasthan, in color",
    summary: "Fort courtyards, desert horizons and heritage stays chosen for their craft.",
    durationDays: 5,
    nights: 4,
    style: "Heritage",
  },
  {
    id: "amalfi-at-your-own-pace",
    slug: "amalfi-at-your-own-pace",
    destinationId: "amalfi-coast",
    title: "Amalfi, at your own pace",
    summary: "A private villa above the sea, boat days and long evenings on the terrace.",
    durationDays: 7,
    nights: 6,
    style: "Coastal",
    featured: true,
    featuredMetadata: "7 days · 6 nights · Private villa · Small group",
  },
  {
    id: "amalfi-slow-days",
    slug: "amalfi-slow-days",
    destinationId: "amalfi-coast",
    title: "Amalfi slow days",
    summary: "Rest, coastal walks and the simple luxury of an unscheduled afternoon.",
    durationDays: 4,
    nights: 3,
    style: "Wellness",
  },
  {
    id: "cape-town-and-the-winelands",
    slug: "cape-town-and-the-winelands",
    destinationId: "cape-town",
    title: "Cape Town & the Winelands",
    summary: "Ocean roads, mountain light and private cellar visits inland.",
    durationDays: 5,
    nights: 4,
    style: "Nature",
  },
] as const;

export const heroAsset = {
  wide: "/images/amalfi-hero-wide.jpg",
  portrait: "/images/amalfi-hero-portrait.jpg",
  caption: "Amalfi Coast, Italy",
} as const;

/** Journey counts are always derived from the journey relation, never stored on destinations. */
export function getJourneyCount(destinationId: string): number {
  return journeys.filter((journey) => journey.destinationId === destinationId).length;
}

export function getFeaturedJourney(): Journey {
  const featured = journeys.find((journey) => journey.featured);
  if (!featured) {
    throw new Error("Canonical featured journey is missing");
  }
  return featured;
}
