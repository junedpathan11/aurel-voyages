/**
 * Canonical demo content for Aurel Voyages and the single source used to seed
 * the database (`prisma/seed.ts`).
 *
 * Runtime pages must NOT read the arrays below: public pages query PostgreSQL
 * through the server-only data layer in `lib/data.ts`. This module is kept
 * for (a) deterministic seeding with the preserved canonical ids, slugs,
 * titles, styles and durations, and (b) type definitions shared with the
 * seed. Journey counts in the runtime UI are always derived from database
 * relations, never from these records.
 *
 * All places, journeys and descriptions are illustrative portfolio demo
 * content: no availability, pricing, reviews or real concierge responses
 * are implied.
 */

export type Region = "Asia" | "Europe" | "Africa";
export type JourneyStyle = "Culture" | "Coastal" | "Heritage" | "Wellness" | "Nature";

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
}

export interface ItineraryDaySeed {
  dayNumber: number;
  title: string;
  description: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  /** Short editorial line used on collection and discovery cards. */
  tagline: string;
  /** Editorial overview used on the destination detail page. */
  description: string;
  image: string;
  imageAlt: string;
  /** Optional secondary editorial image for detail pages and galleries. */
  secondaryImage?: string;
  secondaryImageAlt?: string;
}

export interface Journey {
  id: string;
  slug: string;
  destinationId: string;
  title: string;
  summary: string;
  /** Editorial overview used on the journey detail page. */
  overview: string;
  durationDays: number;
  nights: number;
  style: JourneyStyle;
  featured?: boolean;
  /** Exact canonical metadata string used where the featured journey is displayed. */
  featuredMetadata?: string;
  image: string;
  imageAlt: string;
  galleryImages: readonly GalleryImage[];
  /** One ordered day-by-day item per journey day (dayNumber 1..durationDays). */
  itinerary: readonly ItineraryDaySeed[];
}

export const destinations: readonly Destination[] = [
  {
    id: "kyoto",
    slug: "kyoto",
    name: "Kyoto",
    country: "Japan",
    region: "Asia",
    tagline: "Quiet temples, cedar gardens and the slow choreography of old lanes.",
    description:
      "Kyoto rewards an unhurried pace. Behind its famous landmarks are cedar-scented temple gardens, machiya lanes that empty after dark, and mornings arranged around private access before the crowds arrive. Aurel journeys here are composed around stillness: early temple visits, a tea house garden kept deliberately quiet, and time left unscheduled between them.",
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
    description:
      "Rajasthan is a study in colour and craft: rose sandstone in Jaipur, blue-washed lanes in Jodhpur and the golden ramparts of Jaisalmer catching the last of the desert light. Journeys here move between heritage stays chosen for their architecture and courtyards, private fort visits, and evenings composed around local music, food and the slow theatre of the thar at dusk.",
    image: "/images/rajasthan-jaisalmer.jpg",
    imageAlt: "The golden sandstone ramparts of Jaisalmer Fort rising against a soft evening sky in Rajasthan",
    secondaryImage: "/images/rajasthan-hawa-mahal.jpg",
    secondaryImageAlt: "The pink sandstone facade of Hawa Mahal in Jaipur with its tiered latticed windows",
  },
  {
    id: "amalfi-coast",
    slug: "amalfi-coast",
    name: "Amalfi Coast",
    country: "Italy",
    region: "Europe",
    tagline: "Cliffside terraces, lemon groves and the Tyrrhenian Sea at dusk.",
    description:
      "The Amalfi Coast is a vertical landscape of terraced gardens, lemon groves and small harbours reached by water as often as by road. Aurel journeys here are anchored by a private villa above the sea, with boat days to Capri and hidden coves, garden visits in Ravello, and evenings that belong to the terrace. The pace is the point: nothing essential is scheduled twice.",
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
    description:
      "Cape Town gathers mountain, ocean and vineyard within a single easy sweep. Days move from a Table Mountain morning to the cliff roads of the Cape Peninsula, then inland to private cellar visits in Stellenbosch and Franschhoek. It is a landscape that asks for slowness: long lunches, ocean light, and drives planned around the weather rather than the clock.",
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
    overview:
      "Four days arranged around quiet mornings and empty gardens. You stay in a machiya townhouse in Higashiyama, rise before the city for private temple access in Arashiyama, and spend your afternoons in a tea house garden and the lanes of Gion. Nothing is rushed; the itinerary protects unscheduled time as deliberately as it plans the rest.",
    durationDays: 4,
    nights: 3,
    style: "Culture",
    image: "/images/kyoto-pagoda.jpg",
    imageAlt: "The five-storey Yasaka Pagoda rising above a quiet stone street lined with wooden houses and lanterns in Higashiyama, Kyoto, Japan",
    galleryImages: [
      {
        src: "/images/kyoto-pagoda.jpg",
        alt: "The five-storey Yasaka Pagoda rising above a quiet stone street lined with wooden houses and lanterns in Higashiyama, Kyoto, Japan",
        caption: "Yasaka Pagoda at first light, Higashiyama",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival in Higashiyama",
        description:
          "Settle into a machiya townhouse stay a short walk from Yasaka Pagoda. The afternoon is left deliberately open for a first wander through the old lanes of Ninenzaka and Sannenzaka as the lanterns come on.",
      },
      {
        dayNumber: 2,
        title: "A private temple morning",
        description:
          "An early private visit to a temple garden in Arashiyama before public hours, followed by a slow walk through the bamboo grove. The afternoon returns to Kyoto for a tea house garden and time to rest.",
      },
      {
        dayNumber: 3,
        title: "Gardens, craft and evening lanes",
        description:
          "A guided visit to a zen garden with time to sit in it, a studio visit with a Kyoto craftsman, and an evening in Gion's lantern-lit back streets with dinner at a small counter restaurant.",
      },
      {
        dayNumber: 4,
        title: "A slow departure",
        description:
          "A final morning coffee in the machiya garden, a last walk to Kiyomizu-dera before the crowds, and an unhurried transfer onward. Nothing is scheduled after the farewell visit.",
      },
    ],
  },
  {
    id: "kyoto-and-the-kansai-coast",
    slug: "kyoto-and-the-kansai-coast",
    destinationId: "kyoto",
    title: "Kyoto & the Kansai coast",
    summary: "From temple lanes to the sea, with unhurried transfers along the coast.",
    overview:
      "Six days that pair Kyoto's temple lanes with the quieter Kansai shoreline. After two nights in Kyoto, the journey moves by private transfer to Nara's great hall and temple gardens, then to the coast near Akashi and Kobe for a sea-facing stay, a harbour morning and a final evening above the water.",
    durationDays: 6,
    nights: 5,
    style: "Coastal",
    image: "/images/kyoto-pagoda.jpg",
    imageAlt: "The five-storey Yasaka Pagoda rising above a quiet stone street lined with wooden houses and lanterns in Higashiyama, Kyoto, Japan",
    galleryImages: [
      {
        src: "/images/kyoto-pagoda.jpg",
        alt: "The five-storey Yasaka Pagoda rising above a quiet stone street lined with wooden houses and lanterns in Higashiyama, Kyoto, Japan",
        caption: "Yasaka Pagoda at first light, Higashiyama",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Kyoto arrival, by evening",
        description:
          "Arrive in Kyoto and settle into a machiya stay near the shrines of Higashiyama. The evening is kept free for a lantern walk through Yasaka-dori and a quiet first dinner.",
      },
      {
        dayNumber: 2,
        title: "Temple gardens and the Philosopher's Path",
        description:
          "A private morning garden visit, then the Philosopher's Path at an easy pace with a stop at a small ceramics studio. The afternoon is unprogrammed by design.",
      },
      {
        dayNumber: 3,
        title: "Nara, among the deer and great halls",
        description:
          "Travel to Nara for the great Buddha hall at Todai-ji and the lantern-lit paths of Kasugayama, returning to Kyoto by evening or continuing toward the coast.",
      },
      {
        dayNumber: 4,
        title: "To the Kansai coast",
        description:
          "Transfer to a sea-facing stay near Akashi. The day ends with a harbour walk and dinner composed around the morning's catch, with the Inland Sea in view.",
      },
      {
        dayNumber: 5,
        title: "A day on the water",
        description:
          "A private boat morning crossing to a quiet island shore on Awaji, time on the beach, and a slow return along the coast road as the light changes.",
      },
      {
        dayNumber: 6,
        title: "Coastal morning, onward journey",
        description:
          "A final coastal walk after breakfast and an unhurried transfer onward, with the option to extend a night by the sea.",
      },
    ],
  },
  {
    id: "rajasthan-in-color",
    slug: "rajasthan-in-color",
    destinationId: "rajasthan",
    title: "Rajasthan, in color",
    summary: "Fort courtyards, desert horizons and heritage stays chosen for their craft.",
    overview:
      "Five days through Rajasthan's sandstone cities: Jaipur's pink facades and Amber Fort, Jodhpur's blue lanes beneath Mehrangarh, and Jaisalmer's golden fort above the Thar Desert. Stays are heritage properties chosen for their courtyards and craft, with private visits timed for the best light and evenings of local music and food.",
    durationDays: 5,
    nights: 4,
    style: "Heritage",
    image: "/images/rajasthan-jaisalmer.jpg",
    imageAlt: "The golden sandstone ramparts of Jaisalmer Fort rising against a soft evening sky in Rajasthan",
    galleryImages: [
      {
        src: "/images/rajasthan-jaisalmer.jpg",
        alt: "The golden sandstone ramparts of Jaisalmer Fort rising against a soft evening sky in Rajasthan",
        caption: "Jaisalmer Fort in evening light",
      },
      {
        src: "/images/rajasthan-hawa-mahal.jpg",
        alt: "The pink sandstone facade of Hawa Mahal in Jaipur with its tiered latticed windows",
        caption: "Hawa Mahal, Jaipur",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Jaipur, the pink city",
        description:
          "Arrive in Jaipur and settle into a heritage stay. Begin with Hawa Mahal and the City Palace, then a first evening in the old city's bazaars as the sandstone turns rose.",
      },
      {
        dayNumber: 2,
        title: "Amber Fort at first light",
        description:
          "A private early visit to Amber Fort before the heat, a walk in the stepwell at Abhaneri, and an afternoon of rest in the courtyard before dinner.",
      },
      {
        dayNumber: 3,
        title: "Jodhpur and the blue city",
        description:
          "Travel to Jodhpur for Mehrangarh Fort above the blue-washed old city. The evening is for the lanes below the fort and a rooftop dinner facing the ramparts.",
      },
      {
        dayNumber: 4,
        title: "Jaisalmer, the golden fort",
        description:
          "Continue west to Jaisalmer. Walk the living lanes inside the fort as the stone turns gold, then head into the dunes for sunset and an evening of desert music.",
      },
      {
        dayNumber: 5,
        title: "Desert sunrise and departure",
        description:
          "An optional sunrise over the dunes, breakfast in the fort, and an unhurried transfer onward from Jaisalmer.",
      },
    ],
  },
  {
    id: "amalfi-at-your-own-pace",
    slug: "amalfi-at-your-own-pace",
    destinationId: "amalfi-coast",
    title: "Amalfi, at your own pace",
    summary: "A private villa above the sea, boat days and long evenings on the terrace.",
    overview:
      "Seven days anchored by a private villa above Positano. Boat days reach Capri and the hidden coves of the coast, a morning in Ravello's clifftop gardens balances the sea days, and one afternoon is given to lemon groves and a kitchen table in the hills. Evenings belong to the terrace. This is the canonical featured journey, presented with its exact metadata everywhere it appears.",
    durationDays: 7,
    nights: 6,
    style: "Coastal",
    featured: true,
    featuredMetadata: "7 days · 6 nights · Private villa · Small group",
    image: "/images/amalfi-sunset.jpg",
    imageAlt: "Positano's cliffside houses glowing in low sunset light above the Amalfi Coast",
    galleryImages: [
      {
        src: "/images/amalfi-sunset.jpg",
        alt: "Positano's cliffside houses glowing in low sunset light above the Amalfi Coast",
        caption: "Positano at sunset, from the villa terrace",
      },
      {
        src: "/images/amalfi-hero-wide.jpg",
        alt: "Positano's cliffside houses illuminated at blue hour above the Tyrrhenian Sea on the Amalfi Coast",
        caption: "The Amalfi Coast at blue hour",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival at the villa",
        description:
          "Arrive at a private villa above Positano and take the afternoon slowly: the terrace, the pool, and a first swim before dinner as the houses below light up.",
      },
      {
        dayNumber: 2,
        title: "A private boat day",
        description:
          "Board a private boat for a morning along the coast — hidden coves, a swim stop off Praiano, and lunch moored near Nerano before returning by golden hour.",
      },
      {
        dayNumber: 3,
        title: "Ravello and its gardens",
        description:
          "Drive up to Ravello for the gardens of Villa Cimbrone and Villa Rufolo, where the sea is always in view. Afternoon tea on a terrace, then back down to the villa.",
      },
      {
        dayNumber: 4,
        title: "Capri, early and quiet",
        description:
          "An early crossing to Capri before the day crowds: the Piazzetta at its calmest, a walk toward Punta Tragara, and a private boat around the faraglioni before the return.",
      },
      {
        dayNumber: 5,
        title: "Lemon groves and a kitchen table",
        description:
          "A morning in a family lemon grove above Minori, learning how the sfusato lemons are grown, followed by lunch at the kitchen table and a slow afternoon at the villa.",
      },
      {
        dayNumber: 6,
        title: "Amalfi town and the paper mill valley",
        description:
          "Visit Amalfi's cathedral and harbour in the morning, then walk the quiet path into the Valle delle Ferriere among waterfalls and ferns, with dinner back on the terrace.",
      },
      {
        dayNumber: 7,
        title: "A slow final morning",
        description:
          "Breakfast on the terrace, a last swim, and an unhurried departure along the coast road. The rest of the day is deliberately left empty.",
      },
    ],
  },
  {
    id: "amalfi-slow-days",
    slug: "amalfi-slow-days",
    destinationId: "amalfi-coast",
    title: "Amalfi slow days",
    summary: "Rest, coastal walks and the simple luxury of an unscheduled afternoon.",
    overview:
      "Four days built around rest: a quiet stay above the sea, gentle coastal walks between Praiano and Positano, a boat morning to a swimming cove, and afternoons with nothing scheduled at all. For travellers who want the coast without an itinerary pressing on it.",
    durationDays: 4,
    nights: 3,
    style: "Wellness",
    image: "/images/amalfi-sunset.jpg",
    imageAlt: "Positano's cliffside houses glowing in low sunset light above the Amalfi Coast",
    galleryImages: [
      {
        src: "/images/amalfi-sunset.jpg",
        alt: "Positano's cliffside houses glowing in low sunset light above the Amalfi Coast",
        caption: "Positano at sunset, from the villa terrace",
      },
      {
        src: "/images/amalfi-hero-wide.jpg",
        alt: "Positano's cliffside houses illuminated at blue hour above the Tyrrhenian Sea on the Amalfi Coast",
        caption: "The Amalfi Coast at blue hour",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Arrival and nothing scheduled",
        description:
          "Settle into a quiet stay above the sea near Praiano. The afternoon is intentionally empty — terrace, pool and sea — with dinner at a small trattoria in the village.",
      },
      {
        dayNumber: 2,
        title: "The coastal path to Positano",
        description:
          "Walk the Sentiero degli Dei cliff path at an easy pace, descending into Positano for lunch and a swim, with a private transfer back in the late afternoon.",
      },
      {
        dayNumber: 3,
        title: "A boat morning to a swimming cove",
        description:
          "A private boat crosses to a secluded cove near Nerano for swimming and a long lunch aboard. The afternoon returns to the stay for rest.",
      },
      {
        dayNumber: 4,
        title: "A slow morning, then onward",
        description:
          "Breakfast overlooking the water, a final walk in Praiano's lanes, and an unhurried departure.",
      },
    ],
  },
  {
    id: "cape-town-and-the-winelands",
    slug: "cape-town-and-the-winelands",
    destinationId: "cape-town",
    title: "Cape Town & the Winelands",
    summary: "Ocean roads, mountain light and private cellar visits inland.",
    overview:
      "Five days between ocean and vineyard. A Table Mountain morning opens the journey, followed by the cliff roads of the Cape Peninsula and the penguin colony at Boulders. The middle days move inland to private cellar visits in Stellenbosch and Franschhoek, ending with a coastal evening back in Cape Town.",
    durationDays: 5,
    nights: 4,
    style: "Nature",
    image: "/images/cape-town-table-mountain.jpg",
    imageAlt: "Table Mountain with cloud spilling over its ridge above the dark Atlantic coastline",
    galleryImages: [
      {
        src: "/images/cape-town-table-mountain.jpg",
        alt: "Table Mountain with cloud spilling over its ridge above the dark Atlantic coastline",
        caption: "Table Mountain and the Atlantic coastline",
      },
    ],
    itinerary: [
      {
        dayNumber: 1,
        title: "Table Mountain in the morning",
        description:
          "Arrive in Cape Town and take the cableway up Table Mountain in the early morning light, before the cloud settles on the plateau. The afternoon is for the V&A Waterfront and a first dinner nearby.",
      },
      {
        dayNumber: 2,
        title: "The Cape Peninsula",
        description:
          "Drive the cliff road through Camps Bay and Hout Bay to the Cape of Good Hope, stopping at Boulders Beach for the penguin colony and a fish lunch in Simon's Town.",
      },
      {
        dayNumber: 3,
        title: "Stellenbosch cellars",
        description:
          "Head inland to Stellenbosch for private cellar visits at two family estates, a walk under the oak-lined streets, and lunch among the vines.",
      },
      {
        dayNumber: 4,
        title: "Franschhoek and the valley light",
        description:
          "A slow day in Franschhoek: a morning tasting, the mountain-backed main street, and an evening drive back toward Cape Town as the light changes over the valley.",
      },
      {
        dayNumber: 5,
        title: "A coastal final morning",
        description:
          "A last walk along the Sea Point promenade after breakfast and an unhurried transfer to the airport.",
      },
    ],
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
