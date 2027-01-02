import { z } from "zod";

/**
 * M4.5A editorial depth: best-time-to-visit guidance, destination highlights,
 * signature experiences, journey characteristics and illustrative stays and
 * activities.
 *
 * Fact-check basis: claims are listed with their inspectable sources in
 * docs/editorial-sources.md. Items without a checked source were narrowed or
 * removed. They are general guidance, not forecasts, prices or availability.
 *
 * Illustrative stays and activities describe stay TYPES and experiences that
 * match the itinerary copy. They name no hotel, operator or partner, and they
 * imply no partnership, booking, availability or commercial guarantee.
 *
 * These records are seed input only. Runtime pages read the JSON columns
 * through `lib/data.ts`, which validates them with the schemas below.
 */

export interface TravelSeason {
  label: string;
  months: string;
  note: string;
}

export interface EditorialHighlight {
  title: string;
  description: string;
}

export interface JourneyCharacteristic {
  label: string;
  value: string;
}

export type IllustrativeKind = "stay" | "activity";

export interface IllustrativeStay {
  kind: IllustrativeKind;
  type: string;
  location: string;
  note: string;
}

export interface DestinationEditorial {
  travelSeasons: readonly TravelSeason[];
  highlights: readonly EditorialHighlight[];
  signatureExperiences: readonly EditorialHighlight[];
}

export interface JourneyEditorial {
  characteristics: readonly JourneyCharacteristic[];
  illustrativeStays: readonly IllustrativeStay[];
}

/**
 * Every factual sentence below is either (a) checked against an inspectable
 * official page listed in docs/editorial-sources.md, or (b) general
 * description that does not assert a date, price, availability or partner.
 * Experiences and stays are ILLUSTRATIVE: they describe the type of thing a
 * journey can include, are not offered bookings, and name no operator.
 */
export const destinationEditorial: Readonly<Record<string, DestinationEditorial>> = {
  kyoto: {
    travelSeasons: [
      {
        label: "Spring and autumn",
        months: "Spring blossom and autumn colour",
        note: "Kyoto is best known for cherry blossom in spring and autumn foliage. Exact timing changes each year, so check forecasts before you travel.",
      },
      {
        label: "Busy periods",
        months: "Blossom and foliage peaks",
        note: "Kyoto can be very crowded in peak blossom and foliage periods. Visiting temples early in the morning is a common way to avoid the largest groups.",
      },
      {
        label: "Festival month",
        months: "July",
        note: "Gion Matsuri, Japan's largest festival, includes float processions on 17 and 24 July, with evening parties beforehand.",
      },
    ],
    highlights: [
      {
        title: "Machiya townhouses and Gion",
        description:
          "Traditional wooden machiya houses, and the Gion and Higashiyama districts, where geiko and maiko may be seen in the evening.",
      },
      {
        title: "The bamboo forests of western Kyoto",
        description:
          "Bamboo groves and rural landscapes around the Nishiyama area, away from the central temple districts.",
      },
      {
        title: "Temples in the early morning",
        description:
          "Official guidance recommends visiting popular shrines and temples when they open, when they are less busy.",
      },
    ],
    signatureExperiences: [
      {
        title: "An early temple visit (illustrative)",
        description:
          "An early-morning visit to a temple before the day's visitors arrive, followed by an unscheduled afternoon.",
      },
      {
        title: "A tea garden afternoon (illustrative)",
        description: "An unhurried hour in a quiet garden, with time left unscheduled.",
      },
      {
        title: "An evening walk in Gion (illustrative)",
        description:
          "A walk through Gion's streets in the evening, following the etiquette official guidance asks visitors to keep.",
      },
    ],
  },
  rajasthan: {
    travelSeasons: [
      {
        label: "Coolest daytime highs",
        months: "December – February",
        note: "Generally the coolest months for sightseeing, with cold nights, especially in the desert. Figures to check with the India Meteorological Department before you travel.",
      },
      {
        label: "Hot season",
        months: "April – June",
        note: "Desert cities such as Jaisalmer and Jodhpur can be very hot in these months. Plan sightseeing for early morning and evening.",
      },
      {
        label: "Still warm",
        months: "October and March",
        note: "Often still warm in the desert cities, so these months are warm rather than cool.",
      },
    ],
    highlights: [
      {
        title: "Jaipur, the pink city",
        description:
          "Hawa Mahal's honeycomb facade, built so royal women could watch street processions unseen, and Amber Fort on its hill above Maota Lake.",
      },
      {
        title: "Jodhpur, the blue city",
        description:
          "Blue-painted houses spread below Mehrangarh Fort, which rises on a rocky hill above the city.",
      },
      {
        title: "Jaisalmer, the golden fort",
        description:
          "Jaisalmer Fort, described as the only living fort in Rajasthan, with about 3,000 residents within its walls.",
      },
    ],
    signatureExperiences: [
      {
        title: "Views from Mehrangarh (illustrative)",
        description: "A walk along the fort's ramparts for panoramic views of Jodhpur.",
      },
      {
        title: "A camel safari in the Thar Desert (illustrative)",
        description: "An evening ride into the dunes outside Jaisalmer, with sunset over the sand.",
      },
      {
        title: "Evening music and dance (illustrative)",
        description:
          "Folk music and dance performances, which Jaisalmer's hotels and campsites often host in the evening.",
      },
    ],
  },
  "amalfi-coast": {
    travelSeasons: [
      {
        label: "Summer",
        months: "Summer",
        note: "The busiest period on the coast, with full beaches and roads. Plan boat days and walks early, and confirm ferry and boat times before you travel.",
      },
      {
        label: "Shoulder seasons",
        months: "Spring and early autumn",
        note: "Typically quieter than summer. Ferry and boat schedules change with the season, so check them with the operator.",
      },
    ],
    highlights: [
      {
        title: "Positano above the sea",
        description:
          "A cliffside town whose houses climb steeply above the water, seen from the road and from the sea.",
      },
      {
        title: "The Sanctuary of Santi Cosma e Damiano",
        description:
          "A sanctuary carved into the limestone cliffs above Ravello, with views across the coast.",
      },
      {
        title: "Boats from Amalfi port",
        description:
          "Boat trips along the coast from Amalfi port, including small-boat excursions to quieter coves.",
      },
    ],
    signatureExperiences: [
      {
        title: "A private boat day (illustrative)",
        description: "Hidden coves, a swim stop and lunch on the water.",
      },
      {
        title: "Terrace evenings (illustrative)",
        description: "A long dinner on a terrace above the sea, as the houses below light up.",
      },
      {
        title: "Cliff-path walking (illustrative)",
        description: "Walks along the coast at an easy pace, with time to swim.",
      },
    ],
  },
  "cape-town": {
    travelSeasons: [
      {
        label: "Summer",
        months: "Summer",
        note: "Generally warm and mostly dry. Strong south-easter winds can affect Table Mountain cableway operations, so keep the mountain flexible.",
      },
      {
        label: "Whale season",
        months: "Southern winter and spring",
        note: "Southern right whales come to the coast near Hermanus in the southern winter and spring. Check local operators for current sightings.",
      },
      {
        label: "Harvest",
        months: "Late summer and autumn",
        note: "The Winelands are busiest during harvest. Check estate opening times before you visit.",
      },
    ],
    highlights: [
      {
        title: "Table Mountain National Park",
        description:
          "The park stretches about 70 km from Signal Hill and Table Mountain south to Cape Point, including many Peninsula beaches.",
      },
      {
        title: "Cape Point",
        description:
          "The southern end of the park, where the Peninsula's rocky coast meets the open ocean.",
      },
      {
        title: "Stellenbosch and Franschhoek",
        description:
          "Wine valleys of the Cape Winelands, known for their estates and cellar visits.",
      },
    ],
    signatureExperiences: [
      {
        title: "An early cableway ride (illustrative)",
        description: "A ride up Table Mountain early in the day, weather permitting.",
      },
      {
        title: "Private cellar visits (illustrative)",
        description: "Tastings at family estates in Stellenbosch and Franschhoek.",
      },
      {
        title: "Cape Peninsula drives (illustrative)",
        description: "Scenic coastal drives through the Peninsula, with stops along the way.",
      },
    ],
  },
};

export const journeyEditorial: Readonly<Record<string, JourneyEditorial>> = {
  "kyoto-in-stillness": {
    characteristics: [
      { label: "Pace", value: "Unhurried, with unscheduled time protected on purpose" },
      { label: "Access", value: "Early temple visits, before the day's visitors" },
      { label: "Best suited to", value: "Quiet mornings and slow afternoons" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Machiya townhouse",
        location: "Higashiyama, Kyoto",
        note: "A traditional townhouse stay, chosen for its architecture and courtyard.",
      },
      {
        kind: "activity",
        type: "Zen garden and studio visit",
        location: "Kyoto",
        note: "A guided garden visit with time to sit, and a craftsman's studio.",
      },
    ],
  },
  "kyoto-and-the-kansai-coast": {
    characteristics: [
      { label: "Pace", value: "Moderate, with private transfers between cities" },
      { label: "Landscape", value: "Temple lanes, Nara's great halls and the Inland Sea" },
      { label: "Best suited to", value: "Travellers who want city and coast in one journey" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Machiya stay",
        location: "Higashiyama, Kyoto",
        note: "Two nights in Kyoto before the transfer to the coast.",
      },
      {
        kind: "stay",
        type: "Sea-facing stay",
        location: "Near Akashi, Hyogo",
        note: "A stay with the Inland Sea in view, with a harbour walk on arrival.",
      },
      {
        kind: "activity",
        type: "Private boat morning",
        location: "Awaji Island",
        note: "A crossing to a quiet island shore, with time on the beach.",
      },
    ],
  },
  "rajasthan-in-color": {
    characteristics: [
      { label: "Pace", value: "Three cities in five days, with rest built into each stop" },
      { label: "Landscape", value: "Forts, blue lanes, golden stone and desert dunes" },
      { label: "Best suited to", value: "Heritage architecture and desert evenings" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Heritage stay",
        location: "Jaipur",
        note: "Chosen for its architecture and courtyard, with a first evening in the old city.",
      },
      {
        kind: "activity",
        type: "Desert sunset and music",
        location: "The dunes outside Jaisalmer",
        note: "An evening excursion for sunset and desert music, with an optional sunrise the next morning.",
      },
    ],
  },
  "amalfi-at-your-own-pace": {
    characteristics: [
      { label: "Pace", value: "Slow, with boat days and long evenings on the terrace" },
      { label: "Stay", value: "A private villa above Positano" },
      { label: "Best suited to", value: "Small groups who want the coast at a gentle pace" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Private villa",
        location: "Above Positano",
        note: "A villa with a terrace above the sea, as the journey's anchor.",
      },
      {
        kind: "activity",
        type: "Private boat day",
        location: "The Amalfi Coast",
        note: "Hidden coves, a swim stop and lunch on the water.",
      },
    ],
  },
  "amalfi-slow-days": {
    characteristics: [
      { label: "Pace", value: "Rest-led, with optional walking and swimming" },
      { label: "Stay", value: "A quiet stay above the sea near Praiano" },
      { label: "Best suited to", value: "Travellers who want the coast without a schedule" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Quiet coastal stay",
        location: "Above Praiano",
        note: "A restful stay above the water, with an intentionally empty afternoon.",
      },
      {
        kind: "activity",
        type: "Cliff-path walk",
        location: "Sentiero degli Dei to Positano",
        note: "A walk at an easy pace, descending to Positano for lunch and a swim.",
      },
    ],
  },
  "cape-town-and-the-winelands": {
    characteristics: [
      { label: "Pace", value: "A mix of scenic drives, lunches and cellar visits" },
      { label: "Landscape", value: "Ocean roads, mountain views and vineyard valleys" },
      { label: "Best suited to", value: "Wine, coastline and mountains in one trip" },
    ],
    illustrativeStays: [
      {
        kind: "activity",
        type: "Table Mountain at first light",
        location: "Cape Town",
        note: "An early cableway ride, timed around the wind and the weather.",
      },
      {
        kind: "activity",
        type: "Private cellar visits",
        location: "Stellenbosch and Franschhoek",
        note: "Tastings at family estates, with lunch among the vines.",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Runtime parsers. Values read from JSON columns are validated here; any item
// that does not match the schema is dropped rather than rendered.
// ---------------------------------------------------------------------------

const boundedText = (max: number) => z.string().trim().min(1).max(max);

const travelSeasonSchema = z.object({
  label: boundedText(80),
  months: boundedText(120),
  note: boundedText(400),
});

const editorialHighlightSchema = z.object({
  title: boundedText(120),
  description: boundedText(400),
});

const journeyCharacteristicSchema = z.object({
  label: boundedText(60),
  value: boundedText(160),
});

const illustrativeStaySchema = z.object({
  kind: z.enum(["stay", "activity"]),
  type: boundedText(100),
  location: boundedText(120),
  note: boundedText(300),
});

function parseList<T>(value: unknown, schema: z.ZodType<T>): T[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const parsed = schema.safeParse(item);
    return parsed.success ? [parsed.data] : [];
  });
}

export const parseTravelSeasons = (value: unknown): TravelSeason[] =>
  parseList(value, travelSeasonSchema);

export const parseEditorialHighlights = (value: unknown): EditorialHighlight[] =>
  parseList(value, editorialHighlightSchema);

export const parseJourneyCharacteristics = (value: unknown): JourneyCharacteristic[] =>
  parseList(value, journeyCharacteristicSchema);

export const parseIllustrativeStays = (value: unknown): IllustrativeStay[] =>
  parseList(value, illustrativeStaySchema);
