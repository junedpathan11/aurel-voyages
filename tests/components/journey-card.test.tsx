/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { JourneyCard } from "@/components/journey-card";
import type { JourneySummary } from "@/lib/data";

const standard: JourneySummary = {
  id: "kyoto-in-stillness",
  slug: "kyoto-in-stillness",
  title: "Kyoto, in stillness",
  summary: "Private temple mornings and quiet gardens.",
  durationDays: 4,
  nights: 3,
  style: "Culture",
  featured: false,
  featuredMetadata: null,
  image: "/images/kyoto-pagoda.jpg",
  imageAlt: "The Yasaka Pagoda",
};

const featured: JourneySummary = {
  ...standard,
  id: "amalfi-at-your-own-pace",
  slug: "amalfi-at-your-own-pace",
  title: "Amalfi, at your own pace",
  durationDays: 7,
  nights: 6,
  style: "Coastal",
  featured: true,
  featuredMetadata: "7 days · 6 nights · Private villa · Small group",
};

afterEach(() => {
  cleanup();
});

describe("JourneyCard", () => {
  it("names its single stretched link after the journey title", () => {
    render(<JourneyCard journey={standard} destinationName="Kyoto, Japan" headingLevel={2} />);
    const link = screen.getByRole("link", { name: "View journey: Kyoto, in stillness" });
    expect(link.getAttribute("href")).toBe("/journeys/kyoto-in-stillness");
    expect(screen.getByRole("heading", { level: 2, name: "Kyoto, in stillness" })).toBeTruthy();
  });

  it("derives the metadata line from duration, nights and style", () => {
    render(<JourneyCard journey={standard} destinationName="Kyoto, Japan" />);
    expect(screen.getByText("4 days · 3 nights · Culture")).toBeTruthy();
  });

  it("uses the stored canonical metadata string for the featured journey", () => {
    render(<JourneyCard journey={featured} destinationName="Amalfi Coast, Italy" />);
    expect(screen.getByText("7 days · 6 nights · Private villa · Small group")).toBeTruthy();
    const card = screen.getByText("Amalfi Coast, Italy").closest("article");
    if (!card) throw new Error("Journey card article is missing.");
    // getByRole throws unless the stretched link's accessible name matches.
    expect(
      within(card).getByRole("link", { name: "View journey: Amalfi, at your own pace" }).getAttribute("href"),
    ).toBe("/journeys/amalfi-at-your-own-pace");
  });
});
