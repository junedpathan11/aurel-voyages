/**
 * Pure discovery query parsing, normalization and filtering (M3).
 *
 * This module contains no runtime destination, region or style constants:
 * the permitted vocabularies and the destination→style relationships are
 * supplied by the server-only database catalog (`lib/data.ts`). URL search
 * parameters are the single source of truth for discovery state.
 */

import type { JourneyStyle, Region } from "@/lib/content";

export interface DiscoveryDestination {
  id: string;
  name: string;
  country: string;
  region: Region;
}

export interface DiscoveryQuery {
  q: string;
  regions: Region[];
  styles: JourneyStyle[];
}

export type RawSearchParams =
  | Record<string, string | string[] | undefined>
  | URLSearchParams;

export const EMPTY_DISCOVERY_QUERY: DiscoveryQuery = {
  q: "",
  regions: [],
  styles: [],
};

const MAX_SEARCH_LENGTH = 100;

function rawValues(raw: RawSearchParams, key: string): string[] {
  if (raw instanceof URLSearchParams) return raw.getAll(key);
  const value = raw[key];
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function normalizeTokens<T extends string>(
  raw: RawSearchParams,
  key: string,
  allowed: readonly T[],
): T[] {
  const requested = new Set(
    rawValues(raw, key)
      .flatMap((value) => (typeof value === "string" ? value.split(",") : []))
      .map((token) => token.trim().toLowerCase())
      .filter((token) => token.length > 0),
  );
  // Canonical order comes from the database-derived available list, and
  // unknown or malformed tokens are ignored rather than echoed back.
  return allowed.filter((option) => requested.has(option.toLowerCase()));
}

function normalizeSearch(raw: RawSearchParams): string {
  const first = rawValues(raw, "q").find(
    (value): value is string => typeof value === "string",
  );
  if (!first) return "";
  return first.replace(/\s+/g, " ").trim().toLowerCase().slice(0, MAX_SEARCH_LENGTH);
}

export function normalizeDiscoveryQuery(
  raw: RawSearchParams,
  availableRegions: readonly Region[],
  availableStyles: readonly JourneyStyle[],
): DiscoveryQuery {
  return {
    q: normalizeSearch(raw),
    regions: normalizeTokens(raw, "region", availableRegions),
    styles: normalizeTokens(raw, "style", availableStyles),
  };
}

/**
 * Canonical identity for a client-intended query: search text normalized
 * exactly as the server normalizes it, and Region/Style tokens ordered by
 * the database-derived catalog lists. The client must navigate (and compare
 * navigation identities) with this canonical form — otherwise a click-order
 * query such as `region=Europe,Asia` differs textually from the server's
 * normalized `region=Asia,Europe` and a legitimate confirmation is
 * mistaken for an external navigation. Never mutates the input.
 */
export function canonicalizeDiscoveryQuery(
  query: DiscoveryQuery,
  availableRegions: readonly Region[],
  availableStyles: readonly JourneyStyle[],
): DiscoveryQuery {
  return {
    q: normalizeSearch({ q: query.q }),
    regions: availableRegions.filter((region) => query.regions.includes(region)),
    styles: availableStyles.filter((style) => query.styles.includes(style)),
  };
}

export function hasActiveFilters(query: DiscoveryQuery): boolean {
  return query.q.length > 0 || query.regions.length > 0 || query.styles.length > 0;
}

export function buildDiscoverySearchParams(query: DiscoveryQuery): URLSearchParams {
  const params = new URLSearchParams();
  if (query.q) params.set("q", query.q);
  if (query.regions.length > 0) params.set("region", query.regions.join(","));
  if (query.styles.length > 0) params.set("style", query.styles.join(","));
  return params;
}

export function buildDiscoveryHref(query: DiscoveryQuery): string {
  const params = buildDiscoverySearchParams(query).toString();
  return params ? `/destinations?${params}` : "/destinations";
}

/**
 * Combined case-insensitive name/country search plus Region and Style filters.
 * Style matches require at least one database-backed journey of that style at
 * the destination. Canonical journey counts come from the destination records
 * and are never recalculated from the filtered set.
 */
export function filterDestinations<T extends DiscoveryDestination>(
  destinations: readonly T[],
  query: DiscoveryQuery,
  stylesByDestination: Readonly<Record<string, readonly JourneyStyle[]>>,
): T[] {
  const term = query.q.toLowerCase();
  return destinations.filter((destination) => {
    if (term) {
      const matchesName = destination.name.toLowerCase().includes(term);
      const matchesCountry = destination.country.toLowerCase().includes(term);
      if (!matchesName && !matchesCountry) return false;
    }
    if (query.regions.length > 0 && !query.regions.includes(destination.region)) {
      return false;
    }
    if (query.styles.length > 0) {
      const available = stylesByDestination[destination.id] ?? [];
      if (!query.styles.some((style) => available.includes(style))) return false;
    }
    return true;
  });
}

export function toggleFilter<T extends string>(
  selected: readonly T[],
  option: T,
): T[] {
  return selected.includes(option)
    ? selected.filter((item) => item !== option)
    : [...selected, option];
}
