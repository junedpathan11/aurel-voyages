import { describe, expect, it } from "vitest";
import { cumulativeDayRanges } from "@/lib/day-ranges";

describe("cumulativeDayRanges", () => {
  it("labels consecutive stays cumulatively across the whole itinerary", () => {
    const ranges = cumulativeDayRanges([2, 3, 4]);
    expect(ranges.map((range) => range.label)).toEqual(["Days 1–2", "Days 3–5", "Days 6–9"]);
    expect(ranges.map((range) => [range.startDay, range.endDay])).toEqual([
      [1, 2],
      [3, 5],
      [6, 9],
    ]);
  });

  it("uses a singular label for single-day stops", () => {
    expect(cumulativeDayRanges([1, 1, 2]).map((range) => range.label)).toEqual([
      "Day 1",
      "Day 2",
      "Days 3–4",
    ]);
  });

  it("returns no ranges for an empty itinerary", () => {
    expect(cumulativeDayRanges([])).toEqual([]);
  });

  it("rejects non-positive or non-integer durations instead of clamping", () => {
    expect(() => cumulativeDayRanges([0])).toThrow(RangeError);
    expect(() => cumulativeDayRanges([2, -1])).toThrow(RangeError);
    expect(() => cumulativeDayRanges([1.5])).toThrow(RangeError);
  });
});
