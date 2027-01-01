import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { EXPECTED_SEED_COUNTS, seedCanonicalData } from "@/prisma/seed-data";

vi.mock("server-only", () => ({}));

/**
 * PostgreSQL integration coverage (M2 review M2-02).
 *
 * These tests run ONLY against an explicit, dedicated test database:
 *   TEST_DATABASE_URL=postgresql://.../aurel_test npm run test:integration
 * - Without TEST_DATABASE_URL the suite is explicitly skipped.
 * - The database name must contain "test" and must differ from the runtime
 *   DATABASE_URL; otherwise the suite fails before touching anything.
 * - Bootstrap drops and recreates the `public` schema of that dedicated
 *   database, applies the committed migration SQL, and seeds through the
 *   same `seedCanonicalData` used by `prisma/seed.ts`. It never reads or
 *   writes the application's runtime database.
 */
const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const describeWithDb = testDatabaseUrl ? describe : describe.skip;

function assertDedicatedTestDatabase(url: string): void {
  const parsed = new URL(url);
  const databaseName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!/test/i.test(databaseName)) {
    throw new Error(
      `TEST_DATABASE_URL must point to a dedicated test database (name containing "test"); got "${databaseName}". Refusing to bootstrap a non-test database.`,
    );
  }
  const runtimeUrl = process.env.DATABASE_URL;
  if (runtimeUrl) {
    const runtime = new URL(runtimeUrl);
    const runtimeDatabase = decodeURIComponent(runtime.pathname.replace(/^\//, ""));
    if (
      runtime.hostname === parsed.hostname &&
      runtime.port === parsed.port &&
      runtimeDatabase === databaseName
    ) {
      throw new Error(
        "TEST_DATABASE_URL points at the same database as DATABASE_URL. Integration tests must use a dedicated test database; refusing to proceed.",
      );
    }
  }
}

async function applyMigrationSql(prisma: PrismaClient): Promise<void> {
  const migrationPath = join(
    process.cwd(),
    "prisma/migrations/20261231120000_init/migration.sql",
  );
  const sql = readFileSync(migrationPath, "utf8");
  // The committed migration contains no semicolons inside string literals,
  // so splitting on statement terminators is safe here.
  const statements = sql
    .split(/;\s*\n/)
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
  for (const statement of statements) {
    await prisma.$executeRawUnsafe(statement);
  }
}

describeWithDb("PostgreSQL data layer integrity (dedicated test database)", () => {
  let prisma: PrismaClient;
  let data: typeof import("@/lib/data");

  beforeAll(async () => {
    assertDedicatedTestDatabase(testDatabaseUrl as string);
    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: testDatabaseUrl as string }),
    });
    await prisma.$executeRawUnsafe("DROP SCHEMA IF EXISTS public CASCADE");
    await prisma.$executeRawUnsafe("CREATE SCHEMA public");
    await applyMigrationSql(prisma);
    await seedCanonicalData(prisma);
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
      await prisma.itineraryItem.deleteMany({ where: { journeyId: "rogue-journey" } });
      await prisma.journey.delete({ where: { id: "rogue-journey" } });
      await prisma.destination.delete({ where: { id: "rogue-destination" } });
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
});
