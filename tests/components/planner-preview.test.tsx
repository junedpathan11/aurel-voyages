/** @vitest-environment jsdom */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PlannerPreview } from "@/components/preview-sections";
import type { DestinationSummary } from "@/lib/data";

function destination(id: string, name: string, index: number): DestinationSummary {
  return {
    id,
    slug: id,
    name,
    country: "Country",
    region: "Asia",
    tagline: "Tagline",
    image: `/images/${id}.jpg`,
    imageAlt: name,
    journeyCount: 1,
    // Ordering is supplied by the database layer; the component keeps it.
    ...{ sortIndex: index },
  };
}

const destinations = [
  destination("kyoto", "Kyoto", 0),
  destination("rajasthan", "Rajasthan", 1),
  destination("amalfi-coast", "Amalfi Coast", 2),
  destination("cape-town", "Cape Town", 3),
];

afterEach(() => {
  cleanup();
});

describe("PlannerPreview", () => {
  it("presents an illustrative, non-interactive timeline built from the first three destinations", () => {
    render(<PlannerPreview destinations={destinations} />);
    const timeline = screen.getByRole("list", { name: "Example itinerary timeline" });
    const stops = within(timeline).getAllByRole("listitem");

    expect(stops).toHaveLength(3);
    expect(within(stops[0] as HTMLElement).getByText("Kyoto")).toBeTruthy();
    expect(within(stops[1] as HTMLElement).getByText("Rajasthan")).toBeTruthy();
    expect(within(stops[2] as HTMLElement).getByText("Amalfi Coast")).toBeTruthy();
    expect(screen.queryByText("Cape Town")).toBeNull();
  });

  it("labels each stop with cumulative day ranges and states the total", () => {
    render(<PlannerPreview destinations={destinations} />);
    expect(screen.getByText("Days 1–2")).toBeTruthy();
    expect(screen.getByText("Days 3–5")).toBeTruthy();
    expect(screen.getByText("Days 6–9")).toBeTruthy();
    expect(screen.getByText("9 days")).toBeTruthy();
    expect(screen.getByText("Illustrative example")).toBeTruthy();
  });

  it("keeps thumbnails decorative so the destination names are not announced twice", () => {
    const { container } = render(<PlannerPreview destinations={destinations} />);
    const thumbnails = container.querySelectorAll("li img");
    expect(thumbnails).toHaveLength(3);
    for (const image of Array.from(thumbnails)) {
      expect(image.getAttribute("alt")).toBe("");
    }
  });
});
