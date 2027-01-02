import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { destinationEditorial, journeyEditorial } from "@/lib/editorial";
import { bootstrapTestDatabase } from "./test-database";

vi.mock("server-only", () => ({}));

/**
 * M4.5A editorial persistence regression. Every canonical destination and
 * journey must round-trip its travel seasons, highlights, signature
 * experiences, characteristics and illustrative stays through PostgreSQL JSONB
 * and back through the data layer, with nothing dropped by the parsers.
 * Runs only against the dedicated integration test database.
 */
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const describeWithDb = testDatabaseUrl ? describe : describe.skip;

const DESTINATION_IDS = ["kyoto", "rajasthan", "amalfi-coast", "cape-town"] as const;
const JOURNEY_IDS = [
  "kyoto-in-stillness",
  "kyoto-and-the-kansai-coast",
  "rajasthan-in-color",
  "amalfi-at-your-own-pace",
  "amalfi-slow-days",
  "cape-town-and-the-winelands",
] as const;

describeWithDb("M4.5A editorial content persistence (dedicated test database)", () => {
  let prisma: PrismaClient;
  let data: typeof import("@/lib/data");

  beforeAll(async () => {
    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: testDatabaseUrl as string }),
    });
    await bootstrapTestDatabase(prisma);
    process.env.DATABASE_URL = testDatabaseUrl as string;
    data = await import("@/lib/data");
  });

  afterAll(async () => {
    await data?.prisma.$disconnect();
    await prisma?.$disconnect();
  });

  it("covers exactly the four canonical destinations and six canonical journeys", () => {
    expect(Object.keys(destinationEditorial).sort()).toEqual([...DESTINATION_IDS].sort());
    expect(Object.keys(journeyEditorial).sort()).toEqual([...JOURNEY_IDS].sort());
  });

  it("persists destination editorial JSONB exactly as authored for all four destinations", async () => {
    const rows = await prisma.$queryRawUnsafe<
      { id: string; travelSeasons: unknown; highlights: unknown; signatureExperiences: unknown }[]
    >(`SELECT "id", "travelSeasons", "highlights", "signatureExperiences" FROM "Destination" ORDER BY "id"`);
    expect(rows.map((row) => row.id).sort()).toEqual([...DESTINATION_IDS].sort());

    for (const row of rows) {
      const source = destinationEditorial[row.id];
      expect(source, `source editorial for ${row.id}`).toBeDefined();
      expect(row.travelSeasons).toEqual(JSON.parse(JSON.stringify(source!.travelSeasons)));
      expect(row.highlights).toEqual(JSON.parse(JSON.stringify(source!.highlights)));
      expect(row.signatureExperiences).toEqual(
        JSON.parse(JSON.stringify(source!.signatureExperiences)),
      );
      expect(Array.isArray(row.travelSeasons) && row.travelSeasons.length).toBeGreaterThan(0);
      expect(Array.isArray(row.highlights) && row.highlights.length).toBeGreaterThan(0);
      expect(Array.isArray(row.signatureExperiences) && row.signatureExperiences.length).toBeGreaterThan(0);
    }
  });

  it("persists journey editorial JSONB exactly as authored for all six journeys", async () => {
    const rows = await prisma.$queryRawUnsafe<
      { id: string; characteristics: unknown; illustrativeStays: unknown }[]
    >(`SELECT "id", "characteristics", "illustrativeStays" FROM "Journey" ORDER BY "id"`);
    expect(rows.map((row) => row.id).sort()).toEqual([...JOURNEY_IDS].sort());

    for (const row of rows) {
      const source = journeyEditorial[row.id];
      expect(source, `source editorial for ${row.id}`).toBeDefined();
      expect(row.characteristics).toEqual(JSON.parse(JSON.stringify(source!.characteristics)));
      expect(row.illustrativeStays).toEqual(JSON.parse(JSON.stringify(source!.illustrativeStays)));
      expect(Array.isArray(row.characteristics) && row.characteristics.length).toBeGreaterThan(0);
      expect(Array.isArray(row.illustrativeStays) && row.illustrativeStays.length).toBeGreaterThan(0);
    }
  });

  it("retrieves every destination through the data layer with no parser drops", async () => {
    for (const id of DESTINATION_IDS) {
      const source = destinationEditorial[id]!;
      const detail = await data.getDestinationBySlug(id);
      expect(detail, `detail for ${id}`).not.toBeNull();
      expect(detail!.travelSeasons).toEqual(source.travelSeasons);
      expect(detail!.highlights).toEqual(source.highlights);
      expect(detail!.signatureExperiences).toEqual(source.signatureExperiences);
    }
  });

  it("retrieves every journey through the data layer with no parser drops", async () => {
    for (const id of JOURNEY_IDS) {
      const source = journeyEditorial[id]!;
      const detail = await data.getJourneyBySlug(id);
      expect(detail, `detail for ${id}`).not.toBeNull();
      expect(detail!.characteristics).toEqual(source.characteristics);
      expect(detail!.illustrativeStays).toEqual(source.illustrativeStays);
    }
  });

  it("keeps illustrative stays free of named operators, prices and availability", () => {
    const forbidden = /\b(price|€|£|\$|from \d|book now|available|guarantee|review|rated)\b/i;
    for (const id of JOURNEY_IDS) {
      for (const stay of journeyEditorial[id]!.illustrativeStays) {
        expect(`${stay.type} ${stay.location} ${stay.note}`).not.toMatch(forbidden);
      }
    }
  });
});
