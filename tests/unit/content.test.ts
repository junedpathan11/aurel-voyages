import { describe, expect, it } from "vitest";
import {
  destinations,
  getFeaturedJourney,
  getJourneyCount,
  journeys,
} from "@/lib/content";

describe("canonical destination and journey dataset", () => {
  it("contains exactly four canonical destinations", () => {
    expect(destinations.map((d) => d.name)).toEqual([
      "Kyoto",
      "Rajasthan",
      "Amalfi Coast",
      "Cape Town",
    ]);
    expect(new Set(destinations.map((d) => d.slug)).size).toBe(4);
  });

  it("contains exactly six canonical journeys with unique slugs", () => {
    expect(journeys).toHaveLength(6);
    expect(new Set(journeys.map((j) => j.slug)).size).toBe(6);
    expect(journeys.map((j) => j.title)).toEqual([
      "Kyoto, in stillness",
      "Kyoto & the Kansai coast",
      "Rajasthan, in color",
      "Amalfi, at your own pace",
      "Amalfi slow days",
      "Cape Town & the Winelands",
    ]);
  });

  it("derives journey counts from relations (2, 1, 2, 1) totalling six", () => {
    const counts = destinations.map((d) => getJourneyCount(d.id));
    expect(counts).toEqual([2, 1, 2, 1]);
    expect(counts.reduce((a, b) => a + b, 0)).toBe(journeys.length);
    expect(getJourneyCount("unknown")).toBe(0);
  });

  it("exposes the canonical featured journey and exact metadata", () => {
    const featured = getFeaturedJourney();
    expect(featured.title).toBe("Amalfi, at your own pace");
    expect(featured.featuredMetadata).toBe("7 days · 6 nights · Private villa · Small group");
    expect(journeys.filter((j) => j.featured)).toHaveLength(1);
  });

  it("links every journey to a destination with a licensed image", () => {
    const ids = new Set(destinations.map((d) => d.id));
    for (const journey of journeys) {
      expect(ids.has(journey.destinationId)).toBe(true);
      expect(journey.durationDays).toBeGreaterThan(0);
      expect(journey.nights).toBe(journey.durationDays - 1);
    }
    for (const destination of destinations) {
      expect(destination.image.startsWith("/images/")).toBe(true);
      expect(destination.imageAlt.length).toBeGreaterThan(20);
    }
  });
});
