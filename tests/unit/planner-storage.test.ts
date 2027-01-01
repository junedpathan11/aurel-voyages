import { describe, expect, it } from "vitest";
import { PLANNER_STORAGE_KEY, type PlannerCatalogDestination, type PlannerStops } from "@/lib/planner";
import {
  readPersistedPlanner,
  writePersistedPlanner,
  type StorageLike,
} from "@/lib/planner-storage";

const CATALOG: PlannerCatalogDestination[] = [
  { id: "kyoto", name: "Kyoto", country: "Japan" },
  { id: "rajasthan", name: "Rajasthan", country: "India" },
  { id: "amalfi", name: "Amalfi Coast", country: "Italy" },
  { id: "cape-town", name: "Cape Town", country: "South Africa" },
];

const KEY = PLANNER_STORAGE_KEY;

function memoryStorage(seed?: string) {
  const map = new Map<string, string>();
  if (seed !== undefined) map.set(KEY, seed);
  const storage: StorageLike = {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => void map.set(key, value),
    removeItem: (key) => void map.delete(key),
  };
  return { storage, map };
}

describe("planner storage read boundary", () => {
  it("reads back a valid saved itinerary", () => {
    const { storage } = memoryStorage(
      JSON.stringify({
        version: 1,
        stops: [
          { destinationId: "kyoto", days: 2 },
          { destinationId: "amalfi", days: 3 },
        ],
      }),
    );
    const result = readPersistedPlanner(storage, KEY, CATALOG);
    expect(result.status).toBe("restored");
    expect(result.stops).toEqual([
      { destinationId: "kyoto", days: 2 },
      { destinationId: "amalfi", days: 3 },
    ]);
    expect(result.message).toBeNull();
  });

  it("returns empty without inventing state when nothing is stored", () => {
    const { storage } = memoryStorage();
    expect(readPersistedPlanner(storage, KEY, CATALOG)).toEqual({
      status: "empty",
      stops: [],
      message: null,
    });
  });

  it("rejects invalid payloads, recovers empty and clears the bad key", () => {
    const payloads = [
      "",
      "{not json",
      JSON.stringify({ version: 9, stops: [] }),
      JSON.stringify({ version: 1, stops: [{ destinationId: "atlantis", days: 2 }] }),
      JSON.stringify({
        version: 1,
        stops: [
          { destinationId: "kyoto", days: 2 },
          { destinationId: "kyoto", days: 2 },
        ],
      }),
      JSON.stringify({ version: 1, stops: [{ destinationId: "kyoto", days: 2.5 }] }),
      JSON.stringify({ version: 1, stops: [{ destinationId: "kyoto", days: 8 }] }),
      JSON.stringify({ version: 1, stops: [{ destinationId: "kyoto", days: 15 }] }),
    ];
    for (const payload of payloads) {
      const { storage, map } = memoryStorage(payload);
      const result = readPersistedPlanner(storage, KEY, CATALOG);
      expect(result.status).toBe("invalid");
      expect(result.stops).toEqual([]);
      expect(result.message).toBeTruthy();
      expect(map.has(KEY)).toBe(false);
    }
  });

  it("treats an existing empty-string value as invalid and clears it", () => {
    const { storage, map } = memoryStorage("");
    const result = readPersistedPlanner(storage, KEY, CATALOG);
    expect(result.status).toBe("invalid");
    expect(result.stops).toEqual([]);
    expect(result.message).toContain("could not be read");
    expect(map.has(KEY)).toBe(false);
  });

  it("reports storage unavailability when getItem throws", () => {
    const storage: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    const result = readPersistedPlanner(storage, KEY, CATALOG);
    expect(result.status).toBe("unavailable");
    expect(result.stops).toEqual([]);
    expect(result.message).toMatch(/session only/);
  });

  it("does not throw when removing an invalid payload also throws", () => {
    const { storage } = memoryStorage("{not json");
    const failing: StorageLike = {
      getItem: storage.getItem,
      setItem: storage.setItem,
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(readPersistedPlanner(failing, KEY, CATALOG).status).toBe("invalid");
  });
});

describe("planner storage write boundary", () => {
  it("writes only ids and whole-day durations", () => {
    const stops: PlannerStops = [
      { destinationId: "kyoto", days: 2 },
      { destinationId: "rajasthan", days: 3 },
    ];
    const { storage, map } = memoryStorage();
    expect(writePersistedPlanner(storage, KEY, stops, CATALOG)).toBe(true);
    const raw = map.get(KEY) ?? "";
    expect(raw).not.toContain("Kyoto");
    expect(raw).toContain('"destinationId":"kyoto"');
    expect(raw).toContain('"version":1');
    expect(readPersistedPlanner(storage, KEY, CATALOG).status).toBe("restored");
  });

  it("refuses to write invalid state and storage failures", () => {
    const invalid: PlannerStops = [
      { destinationId: "kyoto", days: 2 },
      { destinationId: "atlantis", days: 2 },
    ];
    const failingWrite: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
      removeItem: () => undefined,
    };
    expect(writePersistedPlanner(failingWrite, KEY, invalid, CATALOG)).toBe(false);
    expect(writePersistedPlanner(failingWrite, KEY, [{ destinationId: "kyoto", days: 2 }], CATALOG)).toBe(false);
  });

  it("round-trips an empty itinerary and keeps it valid", () => {
    const { storage, map } = memoryStorage();
    expect(writePersistedPlanner(storage, KEY, [], CATALOG)).toBe(true);
    expect(map.has(KEY)).toBe(true);
    const restored = readPersistedPlanner(storage, KEY, CATALOG);
    expect(restored.status).toBe("restored");
    expect(restored.stops).toEqual([]);
  });
});
