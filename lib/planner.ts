/**
 * Normative planner rules (M3): pure, deterministic TypeScript functions with
 * no React or DOM dependencies. Every operation returns a new state or the
 * original state unchanged on rejection — never a mutation, never a clamp.
 *
 * Storage format (version 1):
 *   key: "aurel-voyages:planner:v1"
 *   value: { "version": 1, "stops": [{ "destinationId": "kyoto", "days": 2 }] }
 * Only destination IDs, ordered stops and whole-day durations are stored.
 */

export const PLANNER_STORAGE_KEY = "aurel-voyages:planner:v1";
export const PLANNER_STORAGE_VERSION = 1;
export const MAX_DESTINATIONS = 4;
export const MIN_DAYS = 1;
export const MAX_DAYS = 7;
export const MAX_TOTAL_DAYS = 14;
export const DEFAULT_DAYS = 2;

export interface PlannerCatalogDestination {
  id: string;
  name: string;
  country: string;
}

export interface PlannerStop {
  destinationId: string;
  days: number;
}

export type PlannerStops = readonly PlannerStop[];
export type Pace = "Relaxed" | "Balanced" | "Active" | "Not set";
export type MoveDirection = -1 | 1;

export interface PlannerOperationResult {
  stops: PlannerStops;
  error: string | null;
}

export interface PlannerSummary {
  totalDays: number;
  destinationCount: number;
  pace: Pace;
  text: string;
}

export type StateValidation =
  | { valid: true; stops: PlannerStop[] }
  | { valid: false; reason: string };

export type PersistedPlanner =
  | { status: "empty"; stops: PlannerStop[] }
  | { status: "restored"; stops: PlannerStop[] }
  | { status: "invalid"; stops: PlannerStop[]; reason: string };

export function totalDays(stops: PlannerStops): number {
  return stops.reduce((sum, stop) => sum + stop.days, 0);
}

/**
 * Relaxed: T >= 3N; Balanced: 2N <= T < 3N; Active: T < 2N;
 * empty: Not set. Integer arithmetic only.
 */
export function calculatePace(days: number, destinationCount: number): Pace {
  if (destinationCount <= 0 || days <= 0) return "Not set";
  if (days >= 3 * destinationCount) return "Relaxed";
  if (days >= 2 * destinationCount) return "Balanced";
  return "Active";
}

export function getPlannerSummary(stops: PlannerStops): PlannerSummary {
  const days = totalDays(stops);
  const destinationCount = stops.length;
  const pace = calculatePace(days, destinationCount);
  return {
    totalDays: days,
    destinationCount,
    pace,
    text: `${days} ${days === 1 ? "day" : "days"} · ${destinationCount} ${
      destinationCount === 1 ? "destination" : "destinations"
    } · ${pace}`,
  };
}

export function isPlannerValid(
  stops: PlannerStops,
  catalog: readonly PlannerCatalogDestination[],
): boolean {
  return validatePlannerState(stops, catalog).valid;
}

export function validatePlannerState(
  value: unknown,
  catalog: readonly PlannerCatalogDestination[],
): StateValidation {
  if (!Array.isArray(value)) {
    return { valid: false, reason: "Saved itinerary is not a list of stops." };
  }
  if (value.length > MAX_DESTINATIONS) {
    return {
      valid: false,
      reason: `Saved itinerary has more than ${MAX_DESTINATIONS} destinations.`,
    };
  }
  const knownIds = new Set(catalog.map((destination) => destination.id));
  const seen = new Set<string>();
  const stops: PlannerStop[] = [];
  for (const item of value) {
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      return { valid: false, reason: "Saved itinerary contains an invalid stop." };
    }
    const record = item as Record<string, unknown>;
    const destinationId = record.destinationId;
    const days = record.days;
    if (typeof destinationId !== "string" || !knownIds.has(destinationId)) {
      return { valid: false, reason: "Saved itinerary contains an unknown destination." };
    }
    if (seen.has(destinationId)) {
      return { valid: false, reason: "Saved itinerary contains duplicate destinations." };
    }
    if (typeof days !== "number" || !Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
      return {
        valid: false,
        reason: `Saved itinerary contains a stay outside ${MIN_DAYS}–${MAX_DAYS} whole days.`,
      };
    }
    seen.add(destinationId);
    stops.push({ destinationId, days });
  }
  if (totalDays(stops) > MAX_TOTAL_DAYS) {
    return {
      valid: false,
      reason: `Saved itinerary exceeds the ${MAX_TOTAL_DAYS}-day maximum.`,
    };
  }
  return { valid: true, stops };
}

export function serializePlannerState(stops: PlannerStops): string {
  return JSON.stringify({
    version: PLANNER_STORAGE_VERSION,
    stops: stops.map((stop) => ({ destinationId: stop.destinationId, days: stop.days })),
  });
}

export function parsePersistedPlanner(
  raw: string | null | undefined,
  catalog: readonly PlannerCatalogDestination[],
): PersistedPlanner {
  // Only genuinely missing storage (null/undefined) means "no saved
  // itinerary". An existing empty string is a corrupted payload: JSON.parse
  // below rejects it and the caller recovers with a restoration message.
  if (raw === null || raw === undefined) {
    return { status: "empty", stops: [] };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      status: "invalid",
      stops: [],
      reason: "Your saved itinerary could not be read, so we started with an empty planner.",
    };
  }
  if (
    parsed === null ||
    typeof parsed !== "object" ||
    Array.isArray(parsed) ||
    (parsed as Record<string, unknown>).version !== PLANNER_STORAGE_VERSION
  ) {
    return {
      status: "invalid",
      stops: [],
      reason: "Your saved itinerary uses an unrecognised format, so we started with an empty planner.",
    };
  }
  const validation = validatePlannerState(
    (parsed as Record<string, unknown>).stops,
    catalog,
  );
  if (!validation.valid) {
    return {
      status: "invalid",
      stops: [],
      reason: `${validation.reason} We started with an empty planner.`,
    };
  }
  return { status: "restored", stops: validation.stops };
}

function destinationName(
  destinationId: string,
  catalog: readonly PlannerCatalogDestination[],
): string {
  return catalog.find((destination) => destination.id === destinationId)?.name ?? "That destination";
}

function fail(stops: PlannerStops, error: string): PlannerOperationResult {
  return { stops, error };
}

function succeed(stops: PlannerStops): PlannerOperationResult {
  return { stops, error: null };
}

export function addStop(
  stops: PlannerStops,
  destinationId: string,
  catalog: readonly PlannerCatalogDestination[],
): PlannerOperationResult {
  if (!catalog.some((destination) => destination.id === destinationId)) {
    return fail(stops, "That destination is not in our collection.");
  }
  if (stops.some((stop) => stop.destinationId === destinationId)) {
    return fail(stops, `${destinationName(destinationId, catalog)} is already in your itinerary.`);
  }
  if (stops.length >= MAX_DESTINATIONS) {
    return fail(
      stops,
      `Your itinerary can include up to ${MAX_DESTINATIONS} destinations. Remove one before adding another.`,
    );
  }
  if (totalDays(stops) + DEFAULT_DAYS > MAX_TOTAL_DAYS) {
    return fail(
      stops,
      `Adding a ${DEFAULT_DAYS}-day stop would exceed the ${MAX_TOTAL_DAYS}-day maximum. Shorten a stay or remove a destination first.`,
    );
  }
  return succeed([...stops, { destinationId, days: DEFAULT_DAYS }]);
}

export function removeStop(
  stops: PlannerStops,
  index: number,
): PlannerOperationResult {
  if (!Number.isInteger(index) || index < 0 || index >= stops.length) {
    return fail(stops, "That stop is no longer in your itinerary.");
  }
  return succeed(stops.filter((_, position) => position !== index));
}

export function setStopDays(
  stops: PlannerStops,
  index: number,
  days: number,
): PlannerOperationResult {
  if (!Number.isInteger(index) || index < 0 || index >= stops.length) {
    return fail(stops, "That stop is no longer in your itinerary.");
  }
  if (!Number.isInteger(days) || days < MIN_DAYS || days > MAX_DAYS) {
    return fail(
      stops,
      `Each stay must be a whole number of days between ${MIN_DAYS} and ${MAX_DAYS}.`,
    );
  }
  const current = stops[index];
  if (!current) {
    return fail(stops, "That stop is no longer in your itinerary.");
  }
  const nextTotal = totalDays(stops) - current.days + days;
  if (nextTotal > MAX_TOTAL_DAYS) {
    return fail(stops, `Your itinerary cannot exceed ${MAX_TOTAL_DAYS} days in total.`);
  }
  return succeed(stops.map((stop, position) => (position === index ? { ...stop, days } : stop)));
}

export function canDecrementDays(stops: PlannerStops, index: number): boolean {
  const current = stops[index];
  return current !== undefined && current.days > MIN_DAYS;
}

export function canIncrementDays(stops: PlannerStops, index: number): boolean {
  const current = stops[index];
  return current !== undefined && current.days < MAX_DAYS && totalDays(stops) < MAX_TOTAL_DAYS;
}

export function decrementStopDays(
  stops: PlannerStops,
  index: number,
): PlannerOperationResult {
  const current = stops[index];
  if (!current) {
    return fail(stops, "That stop is no longer in your itinerary.");
  }
  if (!canDecrementDays(stops, index)) {
    return fail(stops, `Each stay must be at least ${MIN_DAYS} day.`);
  }
  return setStopDays(stops, index, current.days - 1);
}

export function incrementStopDays(
  stops: PlannerStops,
  index: number,
): PlannerOperationResult {
  const current = stops[index];
  if (!current) {
    return fail(stops, "That stop is no longer in your itinerary.");
  }
  if (current.days >= MAX_DAYS) {
    return fail(stops, `Each stay is limited to ${MAX_DAYS} days.`);
  }
  return setStopDays(stops, index, current.days + 1);
}

export function canMoveStop(
  stops: PlannerStops,
  index: number,
  direction: MoveDirection,
): boolean {
  const target = index + direction;
  return index >= 0 && index < stops.length && target >= 0 && target < stops.length;
}

export function moveStop(
  stops: PlannerStops,
  index: number,
  direction: MoveDirection,
): PlannerOperationResult {
  const target = index + direction;
  if (!canMoveStop(stops, index, direction)) {
    return fail(
      stops,
      direction === -1
        ? "This stop is already first in the itinerary."
        : "This stop is already last in the itinerary.",
    );
  }
  const next: PlannerStop[] = [...stops];
  const current = next[index];
  const swap = next[target];
  if (!current || !swap) {
    return fail(stops, "This stop can no longer be reordered.");
  }
  next[index] = swap;
  next[target] = current;
  return succeed(next);
}
