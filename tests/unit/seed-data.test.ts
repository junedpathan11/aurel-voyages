import { describe, expect, it } from "vitest";
import { destinations, journeys } from "@/lib/content";
import { imageCredits } from "@/lib/image-manifest";

const approvedImagePaths = new Set(imageCredits.map((credit) => credit.path));

describe("canonical seed data integrity (prisma/seed.ts source)", () => {
  it("contains exactly four destinations and six journeys with preserved ids and slugs", () => {
    expect(destinations.map((d) => d.id)).toEqual(["kyoto", "rajasthan", "amalfi-coast", "cape-town"]);
    expect(destinations.map((d) => d.slug)).toEqual(["kyoto", "rajasthan", "amalfi-coast", "cape-town"]);
    expect(journeys.map((j) => j.id)).toEqual([
      "kyoto-in-stillness",
      "kyoto-and-the-kansai-coast",
      "rajasthan-in-color",
      "amalfi-at-your-own-pace",
      "amalfi-slow-days",
      "cape-town-and-the-winelands",
    ]);
    expect(new Set(journeys.map((j) => j.slug)).size).toBe(6);
  });

  it("preserves canonical titles, styles and durations", () => {
    expect(
      journeys.map((j) => [j.title, j.durationDays, j.nights, j.style]),
    ).toEqual([
      ["Kyoto, in stillness", 4, 3, "Culture"],
      ["Kyoto & the Kansai coast", 6, 5, "Coastal"],
      ["Rajasthan, in color", 5, 4, "Heritage"],
      ["Amalfi, at your own pace", 7, 6, "Coastal"],
      ["Amalfi slow days", 4, 3, "Wellness"],
      ["Cape Town & the Winelands", 5, 4, "Nature"],
    ]);
  });

  it("gives every journey exactly one ordered itinerary item per day", () => {
    for (const journey of journeys) {
      expect(journey.itinerary, journey.id).toHaveLength(journey.durationDays);
      expect(
        journey.itinerary.map((day) => day.dayNumber),
        journey.id,
      ).toEqual(journey.itinerary.map((_, index) => index + 1));
      for (const day of journey.itinerary) {
        expect(day.title.length).toBeGreaterThan(0);
        expect(day.description.length).toBeGreaterThan(40);
      }
    }
    const total = journeys.reduce((sum, journey) => sum + journey.itinerary.length, 0);
    expect(total).toBe(31);
  });

  it("keeps exactly one featured journey with the exact canonical metadata", () => {
    const featured = journeys.filter((journey) => journey.featured);
    expect(featured).toHaveLength(1);
    expect(featured[0]?.title).toBe("Amalfi, at your own pace");
    expect(featured[0]?.featuredMetadata).toBe("7 days · 6 nights · Private villa · Small group");
  });

  it("uses only the seven approved photographs for destination, journey and gallery imagery", () => {
    expect(approvedImagePaths.size).toBe(7);
    for (const destination of destinations) {
      expect(approvedImagePaths.has(destination.image), destination.id).toBe(true);
      if (destination.secondaryImage) {
        expect(approvedImagePaths.has(destination.secondaryImage), destination.id).toBe(true);
        expect(destination.secondaryImageAlt?.length).toBeGreaterThan(20);
      }
      expect(destination.description.length).toBeGreaterThan(120);
    }
    for (const journey of journeys) {
      expect(approvedImagePaths.has(journey.image), journey.id).toBe(true);
      expect(journey.galleryImages.length).toBeGreaterThan(0);
      for (const image of journey.galleryImages) {
        expect(approvedImagePaths.has(image.src), `${journey.id}:${image.src}`).toBe(true);
        expect(image.alt.length).toBeGreaterThan(20);
        expect(image.caption.length).toBeGreaterThan(0);
      }
      expect(journey.overview.length).toBeGreaterThan(120);
    }
  });

it("keeps customer-facing copy free of implementation-oriented language (M2-05)", () => {
    const implementationLanguage = /\b(canonical|metadata|seed|seeding|database|relational|derived from|PostgreSQL|Prisma)\b/i;
    for (const destination of destinations) {
      expect(destination.description, destination.id).not.toMatch(implementationLanguage);
      expect(destination.tagline, destination.id).not.toMatch(implementationLanguage);
    }
    for (const journey of journeys) {
      expect(journey.overview, journey.id).not.toMatch(implementationLanguage);
      expect(journey.summary, journey.id).not.toMatch(implementationLanguage);
      for (const image of journey.galleryImages) {
        // No unsupported vantage claims (e.g. "from the villa terrace").
        expect(image.caption, `${journey.id}:${image.src}`).not.toMatch(/terrace/i);
        expect(image.caption, `${journey.id}:${image.src}`).not.toMatch(implementationLanguage);
      }
    }
  });

  it("links every journey to a canonical destination", () => {
    const destinationIds = new Set(destinations.map((d) => d.id));
    for (const journey of journeys) {
      expect(destinationIds.has(journey.destinationId)).toBe(true);
    }
  });
});
