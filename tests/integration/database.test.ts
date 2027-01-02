import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { EXPECTED_SEED_COUNTS, resetCanonicalData, seedCanonicalData } from "@/prisma/seed-data";
import {
  assertIntegrationTestDatabase,
  bootstrapE2ETestDatabase,
  bootstrapTestDatabase,
  E2E_TEST_SUITE,
  INTEGRATION_TEST_SUITE,
  TEST_BOOTSTRAP_MARKER_TABLE,
} from "./test-database";

vi.mock("server-only", () => ({}));

/**
 * PostgreSQL integration coverage (M2 review M2-02, rounds 1-2).
 *
 * These tests run ONLY against an explicit, dedicated test database:
 *   TEST_DATABASE_URL=postgresql://.../aurel_test npm run test:integration
 * - Without TEST_DATABASE_URL the suite is explicitly skipped.
 * - Runtime configuration is loaded the same way as the seed/reset
 *   scripts (`dotenv/config` above, so `.env` is honored consistently);
 *   the dedicated-database guard compares normalized connection identity
 *   (default port 5432 applied, `postgres:`/`postgresql:` unified).
 * - Bootstrap never drops a schema or table. On an empty dedicated
 *   database it applies the committed migration, writes an ownership
 *   marker, and seeds. On a database this suite previously bootstrapped
 *   (marker plus exactly the canonical tables) it clears only suite-owned
 *   rows and reseeds. On any other (foreign) database it refuses and
 *   touches nothing — see `./test-database.ts`.
 * - It never reads or writes the application's runtime database.
 */
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const describeWithDb = testDatabaseUrl ? describe : describe.skip;

async function insertRogueContent(prisma: PrismaClient): Promise<void> {
  await prisma.destination.create({
    data: {
      id: "rogue-destination",
      slug: "rogue-destination",
      name: "Rogue",
      country: "Nowhere",
      region: "Asia",
      tagline: "Probe",
      description: "Probe",
      image: "/images/kyoto-pagoda.jpg",
      imageAlt: "Probe",
    },
  });
  await prisma.journey.create({
    data: {
      id: "rogue-journey",
      slug: "rogue-journey",
      destinationId: "rogue-destination",
      title: "Rogue journey",
      summary: "Probe",
      overview: "Probe",
      durationDays: 1,
      nights: 0,
      style: "Culture",
      image: "/images/kyoto-pagoda.jpg",
      imageAlt: "Probe",
    },
  });
  await prisma.itineraryItem.create({
    data: { journeyId: "rogue-journey", dayNumber: 1, title: "Probe", description: "Probe" },
  });
}

async function removeRogueContent(prisma: PrismaClient): Promise<void> {
  await prisma.itineraryItem.deleteMany({ where: { journeyId: "rogue-journey" } });
  await prisma.journey.delete({ where: { id: "rogue-journey" } });
  await prisma.destination.delete({ where: { id: "rogue-destination" } });
}

/**
 * Wrap a client so the first Journey upsert inside any transaction throws.
 * Used to prove reset atomicity: deletes already executed in the same
 * transaction must roll back with the failed reseed.
 */
function sabotageJourneyUpserts(client: PrismaClient): PrismaClient {
  const sabotaged = Object.create(client) as PrismaClient;
  const runInTransaction = client.$transaction.bind(client) as (
    fn: (tx: unknown) => Promise<unknown>,
    options?: unknown,
  ) => Promise<unknown>;
  Object.defineProperty(sabotaged, "$transaction", {
    value: (fn: (tx: never) => Promise<unknown>, options?: unknown) =>
      runInTransaction(async (tx) => {
        const proxiedTx = new Proxy(tx as Record<string, unknown>, {
          get(target, prop) {
            if (prop === "journey") {
              const journey = target.journey as Record<string, unknown>;
              return new Proxy(journey, {
                get(journeyTarget, journeyProp) {
                  if (journeyProp === "upsert") {
                    return async (): Promise<never> => {
                      throw new Error("injected seed failure");
                    };
                  }
                  const value = Reflect.get(journeyTarget, journeyProp);
                  return typeof value === "function"
                    ? (value as (...args: unknown[]) => unknown).bind(journeyTarget)
                    : value;
                },
              });
            }
            const value = Reflect.get(target, prop);
            return typeof value === "function"
              ? (value as (...args: unknown[]) => unknown).bind(target)
              : value;
          },
        });
        return fn(proxiedTx as never);
      }, options),
  });
  return sabotaged;
}

describeWithDb("PostgreSQL data layer integrity (dedicated test database)", () => {
  let prisma: PrismaClient;
  let data: typeof import("@/lib/data");

  beforeAll(async () => {
    assertIntegrationTestDatabase(
      testDatabaseUrl,
      process.env.DATABASE_URL,
      process.env.E2E_DATABASE_URL,
    );
    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: testDatabaseUrl as string }),
    });
    await bootstrapTestDatabase(prisma);
  });

  afterAll(async () => {
    await data?.prisma.$disconnect();
    await prisma?.$disconnect();
  });

  it("seeds exactly the canonical counts into the dedicated test database", async () => {
    expect(await prisma.destination.count()).toBe(EXPECTED_SEED_COUNTS.destinations);
    expect(await prisma.journey.count()).toBe(EXPECTED_SEED_COUNTS.journeys);
    expect(await prisma.itineraryItem.count()).toBe(EXPECTED_SEED_COUNTS.itineraryItems);
    expect(EXPECTED_SEED_COUNTS).toEqual({ destinations: 4, journeys: 6, itineraryItems: 31 });
  });

  it("derives destination journey counts from relations (2, 1, 2, 1) via the data layer", async () => {
    // Point the server-only data layer at the dedicated test database for
    // this test process only, then import it (its client is created lazily
    // at module load from DATABASE_URL).
    process.env.DATABASE_URL = testDatabaseUrl as string;
    data = await import("@/lib/data");
    const destinations = await data.getDestinations();
    expect(destinations.map((d) => [d.slug, d.journeyCount])).toEqual([
      ["kyoto", 2],
      ["rajasthan", 1],
      ["amalfi-coast", 2],
      ["cape-town", 1],
    ]);
    const featured = await data.getFeaturedJourney();
    expect(data.journeyMetadataLabel(featured)).toBe(
      "7 days · 6 nights · Private villa · Small group",
    );
    expect(await data.getDestinationBySlug("does-not-exist")).toBeNull();
    expect(await data.getJourneyBySlug("does-not-exist")).toBeNull();
  });

  it("preserves canonical slugs, titles, styles and durations", async () => {
    const journeys = await prisma.journey.findMany({ orderBy: { sortOrder: "asc" } });
    expect(journeys.map((j) => [j.slug, j.title, j.durationDays, j.nights, j.style])).toEqual([
      ["kyoto-in-stillness", "Kyoto, in stillness", 4, 3, "Culture"],
      ["kyoto-and-the-kansai-coast", "Kyoto & the Kansai coast", 6, 5, "Coastal"],
      ["rajasthan-in-color", "Rajasthan, in color", 5, 4, "Heritage"],
      ["amalfi-at-your-own-pace", "Amalfi, at your own pace", 7, 6, "Coastal"],
      ["amalfi-slow-days", "Amalfi slow days", 4, 3, "Wellness"],
      ["cape-town-and-the-winelands", "Cape Town & the Winelands", 5, 4, "Nature"],
    ]);
  });

  it("repeat seeding is idempotent and restores canonical values without duplicates", async () => {
    await prisma.journey.update({
      where: { id: "kyoto-in-stillness" },
      data: { title: "MUTATED" },
    });
    await seedCanonicalData(prisma);
    await seedCanonicalData(prisma);
    expect(await prisma.destination.count()).toBe(4);
    expect(await prisma.journey.count()).toBe(6);
    expect(await prisma.itineraryItem.count()).toBe(31);
    const restored = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
    expect(restored?.title).toBe("Kyoto, in stillness");
  });

  it("fails safely and rolls back (no pruning, no partial commit) when unexpected data exists", async () => {
    await insertRogueContent(prisma);
    await prisma.journey.update({
      where: { id: "kyoto-in-stillness" },
      data: { title: "SHOULD ROLLBACK" },
    });

    try {
      await expect(seedCanonicalData(prisma)).rejects.toThrow(/verification failed/i);

      // Nothing was pruned and no partial seed changes were committed.
      expect(await prisma.destination.count()).toBe(5);
      expect(await prisma.journey.count()).toBe(7);
      expect(await prisma.itineraryItem.count()).toBe(32);
      const unchanged = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
      expect(unchanged?.title).toBe("SHOULD ROLLBACK");
    } finally {
      await removeRogueContent(prisma);
    }

    // With the unexpected rows explicitly removed, the safe seed passes again.
    await seedCanonicalData(prisma);
    const restored = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
    expect(restored?.title).toBe("Kyoto, in stillness");
  });

  it("enforces foreign keys, unique constraints and CHECK constraints", async () => {
    await expect(
      prisma.journey.create({
        data: {
          id: "probe-orphan",
          slug: "probe-orphan",
          destinationId: "does-not-exist",
          title: "Probe",
          summary: "Probe",
          overview: "Probe",
          durationDays: 1,
          nights: 0,
          style: "Culture",
          image: "/images/kyoto-pagoda.jpg",
          imageAlt: "Probe",
        },
      }),
    ).rejects.toThrow();
    expect(await prisma.journey.findUnique({ where: { id: "probe-orphan" } })).toBeNull();

    // Duplicate destination slug.
    await expect(
      prisma.destination.create({
        data: {
          id: "probe-duplicate-slug",
          slug: "kyoto",
          name: "Duplicate",
          country: "Nowhere",
          region: "Asia",
          tagline: "Probe",
          description: "Probe",
          image: "/images/kyoto-pagoda.jpg",
          imageAlt: "Probe",
        },
      }),
    ).rejects.toThrow();

    // Duplicate (journeyId, dayNumber) itinerary item.
    await expect(
      prisma.itineraryItem.create({
        data: {
          journeyId: "kyoto-in-stillness",
          dayNumber: 1,
          title: "Duplicate day",
          description: "Probe",
        },
      }),
    ).rejects.toThrow();

    // CHECK constraint: durationDays must be >= 1.
    await expect(
      prisma.journey.create({
        data: {
          id: "probe-check",
          slug: "probe-check",
          destinationId: "kyoto",
          title: "Probe",
          summary: "Probe",
          overview: "Probe",
          durationDays: 0,
          nights: 0,
          style: "Culture",
          image: "/images/kyoto-pagoda.jpg",
          imageAlt: "Probe",
        },
      }),
    ).rejects.toThrow();
  });

  it("stores one ordered itinerary item per journey day", async () => {
    const journeys = await prisma.journey.findMany({
      orderBy: { sortOrder: "asc" },
      include: { itineraryItems: { orderBy: { dayNumber: "asc" } } },
    });
    for (const journey of journeys) {
      expect(journey.itineraryItems, journey.id).toHaveLength(journey.durationDays);
      expect(
        journey.itineraryItems.map((item) => item.dayNumber),
        journey.id,
      ).toEqual(journey.itineraryItems.map((_, index) => index + 1));
    }
  });

  it("schema-only inquiry models exist and hold no seed rows", async () => {
    expect(await prisma.conciergeInquiry.count()).toBe(0);
    expect(await prisma.inquiryRateLimit.count()).toBe(0);
  });

  it("continues to refuse integration-owned databases from E2E bootstrap", async () => {
    await expect(bootstrapE2ETestDatabase(prisma)).rejects.toThrow(
      /not created by the E2E suite/,
    );
    expect(await prisma.destination.count()).toBe(4);
    expect(await prisma.journey.count()).toBe(6);
    expect(await prisma.itineraryItem.count()).toBe(31);
  });

  it("refuses an E2E-owned database before integration writes", async () => {
    const probeId = "e2e-owned-refusal-probe";
    try {
      await prisma.conciergeInquiry.create({
        data: {
          id: probeId,
          name: "Ownership probe",
          email: "e2e-owned-refusal@example.com",
          message: "This sentinel must survive a refused integration bootstrap.",
        },
      });
      await prisma.destination.update({
        where: { id: "kyoto" },
        data: { name: "E2E-owned sentinel" },
      });
      await prisma.$executeRawUnsafe(
        `UPDATE "${TEST_BOOTSTRAP_MARKER_TABLE}" SET "suite" = '${E2E_TEST_SUITE}'`,
      );

      await expect(bootstrapTestDatabase(prisma)).rejects.toThrow(/aurel-integration/);

      // These rows would be deleted or overwritten by the old count-only
      // ownership check. They must remain byte-for-byte logically unchanged.
      expect(
        await prisma.conciergeInquiry.findUnique({ where: { id: probeId } }),
      ).not.toBeNull();
      expect(
        (await prisma.destination.findUnique({ where: { id: "kyoto" } }))?.name,
      ).toBe("E2E-owned sentinel");
      expect(
        await prisma.$queryRawUnsafe<{ suite: string }[]>(
          `SELECT "suite" FROM "${TEST_BOOTSTRAP_MARKER_TABLE}"`,
        ),
      ).toEqual([{ suite: E2E_TEST_SUITE }]);
    } finally {
      // Restore only this test's probe and the dedicated suite-owned state.
      await prisma.$executeRawUnsafe(
        `UPDATE "${TEST_BOOTSTRAP_MARKER_TABLE}" SET "suite" = '${INTEGRATION_TEST_SUITE}'`,
      );
      await prisma.conciergeInquiry.deleteMany({ where: { id: probeId } });
      await resetCanonicalData(prisma);
    }
  });

  it("refuses to bootstrap a foreign database and leaves it completely untouched", async () => {
    // Simulate a pre-existing database this suite did not create: an extra
    // table alongside the owned canonical set (no ownership lineage).
    await prisma.$executeRawUnsafe(`CREATE TABLE "_sentinel_probe" ("note" text NOT NULL)`);
    await prisma.$executeRawUnsafe(
      `INSERT INTO "_sentinel_probe" ("note") VALUES ('keep-me')`,
    );
    try {
      await expect(bootstrapTestDatabase(prisma)).rejects.toThrow(/Refusing to bootstrap/i);

      // Nothing was dropped or reset: sentinel row and canonical data intact.
      const sentinel = await prisma.$queryRawUnsafe<{ note: string }[]>(
        `SELECT "note" FROM "_sentinel_probe"`,
      );
      expect(sentinel.map((row) => row.note)).toEqual(["keep-me"]);
      expect(await prisma.destination.count()).toBe(4);
      expect(await prisma.journey.count()).toBe(6);
      expect(await prisma.itineraryItem.count()).toBe(31);
    } finally {
      // Remove only this test's own probe table, then restore owned state.
      await prisma.$executeRawUnsafe(`DROP TABLE "_sentinel_probe"`);
      await bootstrapTestDatabase(prisma);
    }
  });

  it("resetCanonicalData atomically restores canonical data over rogue rows", async () => {
    await insertRogueContent(prisma);
    await prisma.journey.update({
      where: { id: "kyoto-in-stillness" },
      data: { title: "MUTATED BEFORE RESET" },
    });

    const counts = await resetCanonicalData(prisma);

    expect(counts).toEqual({ destinations: 4, journeys: 6, itineraryItems: 31 });
    expect(await prisma.destination.findUnique({ where: { id: "rogue-destination" } })).toBeNull();
    const restored = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
    expect(restored?.title).toBe("Kyoto, in stillness");
  });

  it("resetCanonicalData rolls back deletes and reseeds when a later step fails", async () => {
    await insertRogueContent(prisma);
    await prisma.journey.update({
      where: { id: "kyoto-in-stillness" },
      data: { title: "SHOULD STAY" },
    });

    await expect(resetCanonicalData(sabotageJourneyUpserts(prisma))).rejects.toThrow(
      /injected seed failure/i,
    );

    // The deletes executed before the failure were rolled back too: rogue
    // rows survive and the canonical mutation is untouched — the database
    // is exactly as it was before the reset attempt.
    expect(await prisma.destination.count()).toBe(5);
    expect(await prisma.journey.count()).toBe(7);
    expect(await prisma.itineraryItem.count()).toBe(32);
    const unchanged = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
    expect(unchanged?.title).toBe("SHOULD STAY");

    await removeRogueContent(prisma);
    await seedCanonicalData(prisma);
    const restored = await prisma.journey.findUnique({ where: { id: "kyoto-in-stillness" } });
    expect(restored?.title).toBe("Kyoto, in stillness");
  });
});
