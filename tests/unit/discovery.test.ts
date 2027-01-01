import { describe, expect, it } from "vitest";
import type { JourneyStyle, Region } from "@/lib/content";
import type { DiscoveryQuery } from "@/lib/discovery";
import {
  buildDiscoveryHref,
  buildDiscoverySearchParams,
  canonicalizeDiscoveryQuery,
  filterDestinations,
  hasActiveFilters,
  normalizeDiscoveryQuery,
  toggleFilter,
} from "@/lib/discovery";

interface Fixture {
  id: string;
  name: string;
  country: string;
  region: Region;
}

const DESTINATIONS: Fixture[] = [
  { id: "kyoto", name: "Kyoto", country: "Japan", region: "Asia" },
  { id: "rajasthan", name: "Rajasthan", country: "India", region: "Asia" },
  { id: "amalfi-coast", name: "Amalfi Coast", country: "Italy", region: "Europe" },
  { id: "cape-town", name: "Cape Town", country: "South Africa", region: "Africa" },
];

const STYLES_BY_DESTINATION: Record<string, JourneyStyle[]> = {
  kyoto: ["Culture", "Coastal"],
  rajasthan: ["Heritage"],
  "amalfi-coast": ["Coastal", "Wellness"],
  "cape-town": ["Nature"],
};

const REGIONS: Region[] = ["Asia", "Europe", "Africa"];
const STYLES: JourneyStyle[] = ["Culture", "Coastal", "Heritage", "Wellness", "Nature"];

describe("discovery query normalization", () => {
  it("returns an empty query for absent or malformed parameters", () => {
    expect(normalizeDiscoveryQuery({}, REGIONS, STYLES)).toEqual({
      q: "",
      regions: [],
      styles: [],
    });
    expect(normalizeDiscoveryQuery({ q: [42, null] as unknown as string[] }, REGIONS, STYLES).q).toBe("");
    expect(normalizeDiscoveryQuery({ region: "Asia", style: "Nature" }, REGIONS, STYLES)).toEqual({
      q: "",
      regions: ["Asia"],
      styles: ["Nature"],
    });
  });

  it("trims, collapses and case-normalizes search text", () => {
    expect(normalizeDiscoveryQuery({ q: "  AMALFI   coast  " }, REGIONS, STYLES).q).toBe(
      "amalfi coast",
    );
  });

  it("accepts repeated and comma-separated filters in canonical database order", () => {
    const query = normalizeDiscoveryQuery(
      { region: ["Europe", "Asia"], style: ["Wellness,Coastal"] },
      REGIONS,
      STYLES,
    );
    expect(query.regions).toEqual(["Asia", "Europe"]);
    expect(query.styles).toEqual(["Coastal", "Wellness"]);
  });

  it("drops unknown and malformed filter values without echoing them", () => {
    const query = normalizeDiscoveryQuery(
      { region: ["asia", "Atlantis", ""], style: ["Coastal", "Space"] },
      REGIONS,
      STYLES,
    );
    expect(query.regions).toEqual(["Asia"]);
    expect(query.styles).toEqual(["Coastal"]);
  });

  it("is vocabulary-driven so synthetic catalogs only expose their own options", () => {
    const query = normalizeDiscoveryQuery({ region: "Europe" }, ["Europe"], []);
    expect(query.regions).toEqual(["Europe"]);
    expect(normalizeDiscoveryQuery({ region: "Asia" }, ["Europe"], []).regions).toEqual([]);
  });

  it("builds clean, comma-separated URL hrefs and empty-state hrefs", () => {
    expect(buildDiscoveryHref({ q: "", regions: [], styles: [] })).toBe("/destinations");
    expect(
      buildDiscoveryHref({ q: "cape", regions: ["Africa"], styles: ["Nature"] }),
    ).toBe("/destinations?q=cape&region=Africa&style=Nature");
    expect(buildDiscoverySearchParams({ q: "cape", regions: [], styles: [] }).toString()).toBe(
      "q=cape",
    );
  });

  it("detects active filters and toggles without mutation", () => {
    const base = { q: "", regions: [] as Region[], styles: [] as JourneyStyle[] };
    expect(hasActiveFilters(base)).toBe(false);
    expect(toggleFilter(base.regions, "Asia")).toEqual(["Asia"]);
    expect(base.regions).toEqual([]);
    expect(toggleFilter(["Asia"], "Asia")).toEqual([]);
  });
});

describe("canonical query identity", () => {
  it("reorders click-order facets into database catalog order", () => {
    expect(
      canonicalizeDiscoveryQuery(
        { q: "kyoto", regions: ["Europe", "Asia"], styles: ["Wellness", "Heritage"] },
        REGIONS,
        STYLES,
      ),
    ).toEqual({
      q: "kyoto",
      regions: ["Asia", "Europe"],
      styles: ["Heritage", "Wellness"],
    });
  });

  it("matches the href the server derives from equivalent raw params", () => {
    const intended: DiscoveryQuery = {
      q: "  Kyoto ",
      regions: ["Europe", "Asia"],
      styles: ["Wellness", "Heritage"],
    };
    const clientHref = buildDiscoveryHref(canonicalizeDiscoveryQuery(intended, REGIONS, STYLES));
    const serverHref = buildDiscoveryHref(
      normalizeDiscoveryQuery(
        { q: "kyoto", region: "Europe,Asia", style: "Wellness,Heritage" },
        REGIONS,
        STYLES,
      ),
    );
    expect(clientHref).toBe(serverHref);
    expect(clientHref).toBe("/destinations?q=kyoto&region=Asia%2CEurope&style=Heritage%2CWellness");
  });

  it("is idempotent and never mutates its input", () => {
    const intended: DiscoveryQuery = {
      q: "KYOTO",
      regions: ["Africa", "Asia"],
      styles: ["Nature", "Culture"],
    };
    const once = canonicalizeDiscoveryQuery(intended, REGIONS, STYLES);
    expect(canonicalizeDiscoveryQuery(once, REGIONS, STYLES)).toEqual(once);
    expect(intended).toEqual({
      q: "KYOTO",
      regions: ["Africa", "Asia"],
      styles: ["Nature", "Culture"],
    });
  });
});

describe("combined discovery filtering", () => {
  const empty = { q: "", regions: [] as Region[], styles: [] as JourneyStyle[] };

  it("returns every destination with no filters", () => {
    expect(filterDestinations(DESTINATIONS, empty, STYLES_BY_DESTINATION)).toHaveLength(4);
  });

  it("matches destination and country case-insensitively", () => {
    expect(
      filterDestinations(DESTINATIONS, { ...empty, q: "KYOTO" }, STYLES_BY_DESTINATION).map(
        (d) => d.id,
      ),
    ).toEqual(["kyoto"]);
    expect(
      filterDestinations(DESTINATIONS, { ...empty, q: "south africa" }, STYLES_BY_DESTINATION).map(
        (d) => d.id,
      ),
    ).toEqual(["cape-town"]);
    expect(
      filterDestinations(DESTINATIONS, { ...empty, q: "ita" }, STYLES_BY_DESTINATION).map(
        (d) => d.id,
      ),
    ).toEqual(["amalfi-coast"]);
  });

  it("applies region and style filters with AND semantics", () => {
    const asia = filterDestinations(
      DESTINATIONS,
      { ...empty, regions: ["Asia"] },
      STYLES_BY_DESTINATION,
    );
    expect(asia.map((d) => d.id)).toEqual(["kyoto", "rajasthan"]);

    const coastal = filterDestinations(
      DESTINATIONS,
      { ...empty, styles: ["Coastal"] },
      STYLES_BY_DESTINATION,
    );
    expect(coastal.map((d) => d.id)).toEqual(["kyoto", "amalfi-coast"]);

    const combined = filterDestinations(
      DESTINATIONS,
      { q: "", regions: ["Asia", "Europe"], styles: ["Coastal"] },
      STYLES_BY_DESTINATION,
    );
    expect(combined.map((d) => d.id)).toEqual(["kyoto", "amalfi-coast"]);
  });

  it("combines search with region and style filters", () => {
    const result = filterDestinations(
      DESTINATIONS,
      { q: "coast", regions: ["Asia", "Europe"], styles: ["Coastal"] },
      STYLES_BY_DESTINATION,
    );
    expect(result.map((d) => d.id)).toEqual(["amalfi-coast"]);
  });

  it("derives style availability only from provided journey relationships", () => {
    const result = filterDestinations(
      DESTINATIONS,
      { ...empty, styles: ["Heritage"] },
      STYLES_BY_DESTINATION,
    );
    expect(result.map((d) => d.id)).toEqual(["rajasthan"]);
    expect(
      filterDestinations(DESTINATIONS, { ...empty, styles: ["Wellness"] }, {}),
    ).toHaveLength(0);
  });

  it("returns an empty result for impossible combinations", () => {
    expect(
      filterDestinations(
        DESTINATIONS,
        { ...empty, regions: ["Africa"], styles: ["Coastal"] },
        STYLES_BY_DESTINATION,
      ),
    ).toEqual([]);
    expect(
      filterDestinations(DESTINATIONS, { q: "Kyoto", regions: ["Europe"], styles: [] }, STYLES_BY_DESTINATION),
    ).toEqual([]);
  });

  it("never mutates its input arrays", () => {
    const query = { q: "", regions: ["Asia"] as Region[], styles: ["Nature"] as JourneyStyle[] };
    filterDestinations(DESTINATIONS, query, STYLES_BY_DESTINATION);
    expect(query).toEqual({ q: "", regions: ["Asia"], styles: ["Nature"] });
  });
});
