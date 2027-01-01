import { describe, expect, it } from "vitest";
import {
  DEFAULT_DAYS,
  MAX_DESTINATIONS,
  MAX_TOTAL_DAYS,
  PLANNER_STORAGE_KEY,
  PLANNER_STORAGE_VERSION,
  addStop,
  calculatePace,
  canDecrementDays,
  canIncrementDays,
  canMoveStop,
  decrementStopDays,
  getPlannerSummary,
  incrementStopDays,
  isPlannerValid,
  moveStop,
  parsePersistedPlanner,
  removeStop,
  serializePlannerState,
  setStopDays,
  totalDays,
  validatePlannerState,
  type PlannerCatalogDestination,
  type PlannerStop,
} from "@/lib/planner";

const CATALOG: PlannerCatalogDestination[] = [
  { id: "kyoto", name: "Kyoto", country: "Japan" },
  { id: "rajasthan", name: "Rajasthan", country: "India" },
  { id: "amalfi", name: "Amalfi Coast", country: "Italy" },
  { id: "cape-town", name: "Cape Town", country: "South Africa" },
];

function stops(...pairs: Array<[string, number]>): PlannerStop[] {
  return pairs.map(([destinationId, days]) => ({ destinationId, days }));
}

describe("pace thresholds", () => {
  it("classifies exact boundaries Relaxed / Balanced / Active", () => {
    // N=2: Active T=3, Balanced T=4..5, Relaxed T>=6
    expect(calculatePace(0, 0)).toBe("Not set");
    expect(calculatePace(0, 3)).toBe("Not set");
    expect(calculatePace(1, 2)).toBe("Active");
    expect(calculatePace(3, 2)).toBe("Active");
    expect(calculatePace(4, 2)).toBe("Balanced");
    expect(calculatePace(5, 2)).toBe("Balanced");
    expect(calculatePace(6, 2)).toBe("Relaxed");
    expect(calculatePace(7, 2)).toBe("Relaxed");
    // N=1: Active T=1, Balanced T=2, Relaxed T>=3
    expect(calculatePace(1, 1)).toBe("Active");
    expect(calculatePace(2, 1)).toBe("Balanced");
    expect(calculatePace(3, 1)).toBe("Relaxed");
    // N=3: Active T=5, Balanced T=6..8, Relaxed T>=9
    expect(calculatePace(5, 3)).toBe("Active");
    expect(calculatePace(6, 3)).toBe("Balanced");
    expect(calculatePace(8, 3)).toBe("Balanced");
    expect(calculatePace(9, 3)).toBe("Relaxed");
  });

  it("summarizes the canonical populated itinerary as 7 days · 3 destinations · Balanced", () => {
    const canonical = stops(["kyoto", 2], ["rajasthan", 3], ["amalfi", 2]);
    expect(getPlannerSummary(canonical).text).toBe("7 days · 3 destinations · Balanced");
    expect(getPlannerSummary([]).text).toBe("0 days · 0 destinations · Not set");
  });

  it("summarizes empty and single-stop itineraries", () => {
    expect(getPlannerSummary([])).toEqual({
      totalDays: 0,
      destinationCount: 0,
      pace: "Not set",
      text: "0 days · 0 destinations · Not set",
    });
    expect(getPlannerSummary(stops(["kyoto", 1])).text).toBe("1 day · 1 destination · Active");
    expect(getPlannerSummary(stops(["kyoto", 2])).text).toBe("2 days · 1 destination · Balanced");
  });
});

describe("add and default behaviour", () => {
  it("appends new stops with two days by default", () => {
    const result = addStop([], "kyoto", CATALOG);
    expect(result.error).toBeNull();
    expect(result.stops).toEqual(stops(["kyoto", DEFAULT_DAYS]));
    expect(DEFAULT_DAYS).toBe(2);
    expect(addStop(result.stops, "rajasthan", CATALOG).stops).toEqual(
      stops(["kyoto", 2], ["rajasthan", 2]),
    );
  });

  it("rejects duplicates, unknown destinations and over-capacity additions without mutation", () => {
    const base = stops(["kyoto", 2], ["rajasthan", 2], ["amalfi", 2], ["cape-town", 2]);
    expect(MAX_DESTINATIONS).toBe(4);
    const duplicate = addStop(base, "kyoto", CATALOG);
    expect(duplicate.error).toMatch(/already in your itinerary/);
    expect(duplicate.stops).toEqual(base);
    const unknown = addStop([], "atlantis", CATALOG);
    expect(unknown.error).toMatch(/not in our collection/);
    expect(unknown.stops).toEqual([]);
    const full = addStop(base, "kyoto", CATALOG);
    expect(full.stops).toEqual(base);
  });

  it("rejects adding a two-day stop when the fourteen-day total would be exceeded", () => {
    const nearLimit = stops(["kyoto", 7], ["rajasthan", 6]);
    const result = addStop(nearLimit, "amalfi", CATALOG);
    expect(result.error).toMatch(/exceed the 14-day maximum/);
    expect(result.stops).toEqual(nearLimit);
    expect(addStop(stops(["kyoto", 7], ["rajasthan", 5]), "amalfi", CATALOG).error).toBeNull();
  });
});

describe("duration limits", () => {
  it("accepts integer days from 1 to 7 and rejects out-of-range values", () => {
    const one = stops(["kyoto", 1]);
    expect(setStopDays(one, 0, 7).error).toBeNull();
    expect(setStopDays(one, 0, 0).error).toMatch(/whole number of days between 1 and 7/);
    expect(setStopDays(one, 0, 8).error).toMatch(/whole number of days between 1 and 7/);
    expect(setStopDays(one, 0, 2.5).error).toMatch(/whole number of days/);
    expect(setStopDays(one, 0, Number.NaN).error).not.toBeNull();
    expect(setStopDays(one, 0, 0).stops).toEqual(one);
  });

  it("rejects any edit that would exceed the fourteen-day total, never clamping", () => {
    const nearLimit = stops(["kyoto", 7], ["rajasthan", 6], ["amalfi", 1]);
    const result = setStopDays(nearLimit, 1, 7);
    expect(result.error).toMatch(/cannot exceed 14 days/);
    expect(result.stops).toEqual(nearLimit);
    expect(totalDays(result.stops)).toBe(14);
  });

  it("enables plus only below seven days and below the total limit, and minus only above one", () => {
    const low = stops(["kyoto", 1], ["rajasthan", 1]);
    expect(canDecrementDays(low, 0)).toBe(false);
    expect(canIncrementDays(low, 0)).toBe(true);
    const high = stops(["kyoto", 7], ["rajasthan", 7]);
    expect(canIncrementDays(high, 0)).toBe(false);
    expect(canDecrementDays(high, 0)).toBe(true);
    const cap = stops(["kyoto", 7], ["rajasthan", 7]);
    expect(canIncrementDays(cap, 1)).toBe(false);
    const middle = stops(["kyoto", 4]);
    expect(canDecrementDays(middle, 0)).toBe(true);
    expect(canIncrementDays(middle, 0)).toBe(true);
    expect(canDecrementDays([], 0)).toBe(false);
    expect(canIncrementDays([], 0)).toBe(false);
  });

  it("returns explicit rejection messages for boundary operations", () => {
    const one = stops(["kyoto", 1]);
    expect(decrementStopDays(one, 0).error).toMatch(/at least 1 day/);
    expect(decrementStopDays(one, 0).stops).toEqual(one);
    const seven = stops(["kyoto", 7]);
    expect(incrementStopDays(seven, 0).error).toMatch(/limited to 7 days/);
    expect(incrementStopDays(seven, 0).stops).toEqual(seven);
    const atTotal = stops(["kyoto", 6], ["rajasthan", 7], ["amalfi", 1]);
    const blocked = incrementStopDays(atTotal, 0);
    expect(blocked.error).toMatch(/cannot exceed 14 days/);
    expect(blocked.stops).toEqual(atTotal);
    expect(totalDays(blocked.stops)).toBe(14);
    expect(decrementStopDays(one, 9).error).toMatch(/no longer in your itinerary/);
  });

  it("never mutates the original stops array", () => {
    const original = stops(["kyoto", 2]);
    const changed = setStopDays(original, 0, 5);
    expect(original).toEqual(stops(["kyoto", 2]));
    expect(changed.stops).toEqual(stops(["kyoto", 5]));
  });
});

describe("remove, reorder and order invariance", () => {
  it("removes a stop and rejects invalid indices", () => {
    const base = stops(["kyoto", 2], ["rajasthan", 3]);
    expect(removeStop(base, 0).stops).toEqual(stops(["rajasthan", 3]));
    expect(removeStop(base, 2).error).toMatch(/no longer in your itinerary/);
    expect(removeStop(base, -1).stops).toEqual(base);
    expect(removeStop(base, 0).stops).not.toBe(base);
  });

  it("treats an empty planner as valid and removal of the last stop as valid", () => {
    const one = stops(["kyoto", 2]);
    expect(isPlannerValid([], CATALOG)).toBe(true);
    expect(removeStop(one, 0).stops).toEqual([]);
    expect(isPlannerValid(removeStop(one, 0).stops, CATALOG)).toBe(true);
  });

  it("moves stops up and down without changing totals or pace", () => {
    const base = stops(["kyoto", 2], ["rajasthan", 3], ["amalfi", 2]);
    const up = moveStop(base, 1, -1);
    expect(up.error).toBeNull();
    expect(up.stops).toEqual(stops(["rajasthan", 3], ["kyoto", 2], ["amalfi", 2]));
    expect(totalDays(up.stops)).toBe(totalDays(base));
    expect(getPlannerSummary(up.stops).text).toBe(getPlannerSummary(base).text);
    const down = moveStop(up.stops, 0, 1);
    expect(down.stops).toEqual(base);
    expect(canMoveStop(base, 0, -1)).toBe(false);
    expect(canMoveStop(base, 2, 1)).toBe(false);
    expect(moveStop(base, 0, -1).error).toMatch(/already first/);
    expect(moveStop(base, 2, 1).error).toMatch(/already last/);
    expect(moveStop(base, 0, -1).stops).toEqual(base);
  });

  it("rejects reorder requests for missing stops", () => {
    expect(moveStop([], 0, 1).error).not.toBeNull();
    expect(moveStop([], 0, 1).stops).toEqual([]);
  });
});

describe("persisted state validation", () => {
  it("round-trips ids, order and durations in a versioned payload", () => {
    const canonical = stops(["kyoto", 2], ["rajasthan", 3], ["amalfi", 2]);
    const raw = serializePlannerState(canonical);
    expect(raw).toContain(`"version":${PLANNER_STORAGE_VERSION}`);
    expect(raw).not.toContain("Kyoto");
    expect(raw).not.toContain("country");
    expect(PLANNER_STORAGE_KEY).toBe("aurel-voyages:planner:v1");
    expect(parsePersistedPlanner(raw, CATALOG)).toEqual({ status: "restored", stops: canonical });
  });

  it("treats only missing storage as a clean empty itinerary", () => {
    expect(parsePersistedPlanner(null, CATALOG).status).toBe("empty");
    expect(parsePersistedPlanner(undefined, CATALOG).status).toBe("empty");
  });

  it("treats an existing empty string as invalid JSON, not absent storage", () => {
    const result = parsePersistedPlanner("", CATALOG);
    expect(result.status).toBe("invalid");
    expect(result.stops).toEqual([]);
    if (result.status === "invalid") {
      expect(result.reason).toContain("could not be read");
    }
  });

  it("rejects malformed JSON and unrecognised versions", () => {
    expect(parsePersistedPlanner("{not json", CATALOG).status).toBe("invalid");
    expect(parsePersistedPlanner('{"version":2,"stops":[]}', CATALOG).status).toBe("invalid");
    expect(parsePersistedPlanner('{"stops":[]}', CATALOG).status).toBe("invalid");
    expect(parsePersistedPlanner("[]", CATALOG).status).toBe("invalid");
    expect(parsePersistedPlanner('{"version":1,"stops":{}}', CATALOG).status).toBe("invalid");
  });

  it("rejects unknown ids, duplicates, fractional days and out-of-range durations", () => {
    const cases: Array<unknown> = [
      [{ destinationId: "atlantis", days: 2 }],
      [{ destinationId: "kyoto", days: 2 }, { destinationId: "kyoto", days: 3 }],
      [{ destinationId: "kyoto", days: 2.5 }],
      [{ destinationId: "kyoto", days: 0 }],
      [{ destinationId: "kyoto", days: 8 }],
      [{ destinationId: "kyoto", days: Number.NaN }],
      [{ destinationId: 7, days: 2 }],
      ["kyoto"],
      [null],
    ];
    for (const value of cases) {
      const result = validatePlannerState(value, CATALOG);
      expect(result.valid, JSON.stringify(value)).toBe(false);
    }
  });

  it("rejects more than four stops and more than fourteen total days", () => {
    const five = stops(
      ["kyoto", 1],
      ["rajasthan", 1],
      ["amalfi", 1],
      ["cape-town", 1],
      ["kyoto", 1],
    );
    expect(five).toHaveLength(5);
    expect(validatePlannerState(five, CATALOG).valid).toBe(false);
    const tooLong = stops(["kyoto", 7], ["rajasthan", 7], ["amalfi", 1]);
    expect(validatePlannerState(tooLong, CATALOG).valid).toBe(false);
    const exactlyFourteen = stops(
      ["kyoto", 7],
      ["rajasthan", 4],
      ["amalfi", 2],
      ["cape-town", 1],
    );
    expect(totalDays(exactlyFourteen)).toBe(MAX_TOTAL_DAYS);
    expect(validatePlannerState(exactlyFourteen, CATALOG).valid).toBe(true);
  });

  it("rejects invalid state against a synthetic catalog", () => {
    const synthetic: PlannerCatalogDestination[] = [{ id: "synth", name: "Synth", country: "Nowhere" }];
    expect(validatePlannerState(stops(["kyoto", 2]), synthetic).valid).toBe(false);
    expect(validatePlannerState(stops(["synth", 1]), synthetic).valid).toBe(true);
  });
});
