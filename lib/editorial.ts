import { z } from "zod";

/**
 * M4.5A editorial depth: best-time-to-visit guidance, destination highlights,
 * signature experiences, journey characteristics and illustrative stays and
 * activities.
 *
 * Fact-check basis: seasonal statements were compared across multiple
 * published travel guides and climate summaries during M4.5A (see
 * docs/editorial-sources.md). They are general guidance, not forecasts,
 * prices or availability.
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

export const destinationEditorial: Readonly<Record<string, DestinationEditorial>> = {
  kyoto: {
    travelSeasons: [
      {
        label: "Spring blossom",
        months: "Late March – early April",
        note: "Cherry blossom lasts only about a week at any single site. It is the busiest season, so book early and start before the tour groups.",
      },
      {
        label: "Green and quieter",
        months: "Late May and October",
        note: "Warm walking weather and fewer visitors than the blossom and foliage peaks. Early autumn colour begins in the higher gardens.",
      },
      {
        label: "Autumn foliage",
        months: "Mid-November – early December",
        note: "Maples and ginkgoes peak in central Kyoto, with evening illuminations at several temples. Among the year's busiest weeks.",
      },
    ],
    highlights: [
      {
        title: "Yasaka Pagoda and the Higashiyama lanes",
        description:
          "Stone lanes, wooden machiya houses and lanterns within an easy walk of the pagoda.",
      },
      {
        title: "The Arashiyama bamboo grove",
        description:
          "Best reached early, before the day's visitors, as part of a private temple morning.",
      },
      {
        title: "Kiyomizu-dera above the city",
        description:
          "A final morning visit, timed before the crowds, before an unhurried onward transfer.",
      },
    ],
    signatureExperiences: [
      {
        title: "A private temple morning",
        description:
          "Early access to a temple garden before public hours, followed by a slow afternoon.",
      },
      {
        title: "A tea house garden afternoon",
        description: "An unhurried hour in a quiet garden, with time left unscheduled to rest.",
      },
      {
        title: "Lantern-lit Gion",
        description:
          "An evening in Gion's back streets as the lanterns come on, with dinner at a small counter.",
      },
    ],
  },
  rajasthan: {
    travelSeasons: [
      {
        label: "Cool season",
        months: "October – March",
        note: "Days are warm and dry and nights cool. November and February are the most comfortable months for a full circuit.",
      },
      {
        label: "Coolest days",
        months: "December – January",
        note: "The coolest daytime temperatures of the year, with cold desert nights and the highest holiday demand. Book early.",
      },
      {
        label: "Hot season",
        months: "April – June",
        note: "Jaisalmer and Jodhpur regularly pass 40°C. Sightseeing moves to early mornings, and Mount Abu is a cooler hill-station alternative.",
      },
    ],
    highlights: [
      {
        title: "Jaipur's rose sandstone",
        description:
          "Hawa Mahal's tiered latticed facade and the City Palace, followed by the old city's bazaars.",
      },
      {
        title: "Amber Fort and the Abhaneri stepwell",
        description:
          "A private early visit to the fort before the heat, and a walk down the stepwell at Abhaneri.",
      },
      {
        title: "Jodhpur's blue city below Mehrangarh",
        description:
          "The fort above blue-washed lanes, with a rooftop dinner facing the ramparts.",
      },
      {
        title: "Jaisalmer's living golden fort",
        description:
          "Lanes inside the fort as the stone turns gold, then the dunes for sunset.",
      },
    ],
    signatureExperiences: [
      {
        title: "A rooftop dinner facing the ramparts",
        description: "An evening meal above Jodhpur's blue lanes, with Mehrangarh lit above.",
      },
      {
        title: "Desert sunset and music",
        description:
          "An evening in the dunes outside Jaisalmer, with desert music as the light fades.",
      },
      {
        title: "Courtyard heritage stays",
        description:
          "Stays chosen for their architecture and courtyards, in place of standard hotel rooms.",
      },
    ],
  },
  "amalfi-coast": {
    travelSeasons: [
      {
        label: "Best balance",
        months: "May – mid-June",
        note: "Warm weather, the full ferry network and a swimmable sea in the later weeks, with fewer visitors than midsummer.",
      },
      {
        label: "Warm sea, easing crowds",
        months: "Mid-September – early October",
        note: "The sea stays warm after summer and the crowds ease after August. Ferry schedules begin to reduce late in October.",
      },
      {
        label: "Peak season",
        months: "July – August",
        note: "The hottest and busiest months, with full beaches and full coast roads. Plan boat days and walks early.",
      },
    ],
    highlights: [
      {
        title: "Positano from the water",
        description: "Cliffside houses seen from the sea on a private boat day.",
      },
      {
        title: "Ravello's clifftop gardens",
        description: "Villa Cimbrone and Villa Rufolo, with the sea in view from most terraces.",
      },
      {
        title: "Capri, early and quiet",
        description:
          "An early crossing to reach the Piazzetta before the day visitors and a boat round the faraglioni.",
      },
    ],
    signatureExperiences: [
      {
        title: "Private boat days",
        description: "Hidden coves, swim stops and lunch on the water.",
      },
      {
        title: "Lemon groves above Minori",
        description:
          "A morning learning how sfusato lemons are grown, followed by lunch at a family kitchen table.",
      },
      {
        title: "Terrace evenings",
        description: "Long dinners on the villa terrace as the houses below light up.",
      },
    ],
  },
  "cape-town": {
    travelSeasons: [
      {
        label: "Summer",
        months: "November – March",
        note: "Warm, mostly dry days and long evenings. The south-easter is strongest in December and January and can close the cableway, so keep Table Mountain flexible.",
      },
      {
        label: "Whale season",
        months: "June – November, peaking August – October",
        note: "Southern right whales gather in Walker Bay near Hermanus, about two hours from Cape Town by road. Sightings are most frequent in the peak months.",
      },
      {
        label: "Harvest",
        months: "February – April",
        note: "The Winelands are in harvest season, with cellar activity in Stellenbosch and Franschhoek.",
      },
    ],
    highlights: [
      {
        title: "Table Mountain at first light",
        description: "A cableway ride early, before cloud settles on the plateau.",
      },
      {
        title: "The Cape Peninsula",
        description: "Cliff roads through Camps Bay and Hout Bay to the Cape of Good Hope.",
      },
      {
        title: "Stellenbosch and Franschhoek",
        description: "Oak-lined streets, private cellar visits and the light over the valleys.",
      },
    ],
    signatureExperiences: [
      {
        title: "Penguins at Boulders Beach",
        description:
          "The African penguin colony at Boulders, followed by a fish lunch in Simon's Town.",
      },
      {
        title: "Private cellar visits",
        description: "Tastings at family estates in Stellenbosch, and a morning in Franschhoek.",
      },
      {
        title: "The Sea Point promenade",
        description: "A last walk along the ocean before the transfer to the airport.",
      },
    ],
  },
};

export const journeyEditorial: Readonly<Record<string, JourneyEditorial>> = {
  "kyoto-in-stillness": {
    characteristics: [
      { label: "Pace", value: "Unhurried, with unscheduled time protected on purpose" },
      { label: "Access", value: "Private early temple visit before public hours" },
      { label: "Best suited to", value: "Quiet mornings and slow afternoons" },
    ],
    illustrativeStays: [
      {
        kind: "stay",
        type: "Machiya townhouse",
        location: "Higashiyama, Kyoto",
        note: "A traditional townhouse stay, a short walk from Yasaka Pagoda.",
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
      { label: "Pace", value: "Four cities in five days, with rest built into each stop" },
      { label: "Landscape", value: "Forts, stepwells, blue lanes and desert dunes" },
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
        note: "A villa with a terrace and pool above the sea, as the journey's anchor.",
      },
      {
        kind: "activity",
        type: "Private boat day",
        location: "The Amalfi Coast",
        note: "Hidden coves, a swim stop off Praiano and lunch moored near Nerano.",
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
      { label: "Landscape", value: "Ocean roads, mountain light and vineyard valleys" },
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
