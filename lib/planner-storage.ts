/**
 * Storage boundary for M3 planner persistence. Kept free of React so read and
 * write failure paths are independently testable with injected storage mocks.
 */

import {
  parsePersistedPlanner,
  serializePlannerState,
  validatePlannerState,
  type PlannerCatalogDestination,
  type PlannerStops,
} from "@/lib/planner";

export interface StorageLike {
  getItem(key: string): string | null | undefined;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type StorageReadResult =
  | { status: "empty"; stops: PlannerStops; message: null }
  | { status: "restored"; stops: PlannerStops; message: null }
  | { status: "invalid"; stops: PlannerStops; message: string }
  | { status: "unavailable"; stops: PlannerStops; message: string };

export function readPersistedPlanner(
  storage: StorageLike,
  key: string,
  catalog: readonly PlannerCatalogDestination[],
): StorageReadResult {
  let raw: string | null | undefined;
  try {
    raw = storage.getItem(key);
  } catch {
    return {
      status: "unavailable",
      stops: [],
      message: "Browser storage is unavailable; your itinerary will be saved for this session only.",
    };
  }
  const result = parsePersistedPlanner(raw, catalog);
  if (result.status === "restored") {
    return { status: "restored", stops: result.stops, message: null };
  }
  if (result.status === "empty") {
    return { status: "empty", stops: [], message: null };
  }
  try {
    storage.removeItem(key);
  } catch {
    // Removal failure is non-blocking; the invalid state is ignored either way.
  }
  return { status: "invalid", stops: [], message: result.reason };
}

/** Returns false when storage is unavailable or full; the caller stays in memory. */
export function writePersistedPlanner(
  storage: StorageLike,
  key: string,
  stops: PlannerStops,
  catalog: readonly PlannerCatalogDestination[],
): boolean {
  if (!validatePlannerState(stops, catalog).valid) return false;
  try {
    storage.setItem(key, serializePlannerState(stops));
    return true;
  } catch {
    return false;
  }
}
