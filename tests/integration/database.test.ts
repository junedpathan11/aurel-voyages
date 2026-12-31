import { afterAll, describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";

vi.mock("server-only", () => ({}));

// Integration coverage against a real, isolated PostgreSQL database.
// Run with a seeded test database, e.g.:
//   DATABASE_URL=postgresql://.../aurel_test npm run test:integration
// Without DATABASE_URL the suite is skipped explicitly (never passed silently).
const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
const describeWithDb = hasDatabaseUrl ? describe : describe.skip;

describeWithDb("PostgreSQL data layer integrity", () => {
  let data: typeof import("@/lib/data");
  let prisma: PrismaClient;

  afterAll(async () => {
    await prisma?.$disconnect();
  });

  it("loads the server-only data layer against the seeded database", async () => {
    data = await import("@/lib/data");
    prisma = data.prisma;
    expect(prisma).toBeDefined();
  });

  it("contains exactly four destinations and six journeys", async () => {
    expect(await prisma.destination.count()).toBe(4);
    expect(await prisma.journey.count()).toBe(6);
  });

  it("derives destination journey counts from relations (2, 1, 2, 1)", async () => {
    const destinations = await data.getDestinations();
    expect(destinations.map((d) => [d.slug, d.journeyCount])).toEqual([
      ["kyoto", 2],
      ["rajasthan", 1],
      ["amalfi-coast", 2],
      ["cape-town", 1],
    ]);
    expect(destinations.reduce((sum, d) => sum + d.journeyCount, 0)).toBe(6);
  });

  it("preserves canonical slugs, titles, styles and durations in the database", async () => {
    const journeys = await prisma.journey.findMany({ orderBy: { sortOrder: "asc" } });
    expect(
      journeys.map((j) => [j.slug, j.title, j.durationDays, j.nights, j.style]),
    ).toEqual([
      ["kyoto-in-stillness", "Kyoto, in stillness", 4, 3, "Culture"],
      ["kyoto-and-the-kansai-coast", "Kyoto & the Kansai coast", 6, 5, "Coastal"],
      ["rajasthan-in-color", "Rajasthan, in color", 5, 4, "Heritage"],
      ["amalfi-at-your-own-pace", "Amalfi, at your own pace", 7, 6, "Coastal"],
      ["amalfi-slow-days", "Amalfi slow days", 4, 3, "Wellness"],
      ["cape-town-and-the-winelands", "Cape Town & the Winelands", 5, 4, "Nature"],
    ]);
  });

  it("enforces foreign-key integrity from journeys to destinations", async () => {
    const destinationIds = new Set(
      (await prisma.destination.findMany({ select: { id: true } })).map((row) => row.id),
    );
    const allJourneys = await prisma.journey.findMany({ select: { destinationId: true } });
    expect(allJourneys.every((journey) => destinationIds.has(journey.destinationId))).toBe(true);

    await expect(
      prisma.journey.create({
        data: {
          id: "integration-probe-orphan",
          slug: "integration-probe-orphan",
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
    expect(
      await prisma.journey.findUnique({ where: { id: "integration-probe-orphan" } }),
    ).toBeNull();
  });

  it("enforces unique slugs at the database level", async () => {
    await expect(
      prisma.destination.create({
        data: {
          id: "integration-probe-dup",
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
    expect(journeys.reduce((sum, j) => sum + j.itineraryItems.length, 0)).toBe(31);
  });

  it("exposes the featured journey with its exact canonical metadata", async () => {
    const featured = await data.getFeaturedJourney();
    expect(featured.slug).toBe("amalfi-at-your-own-pace");
    expect(featured.title).toBe("Amalfi, at your own pace");
    expect(data.journeyMetadataLabel(featured)).toBe(
      "7 days · 6 nights · Private villa · Small group",
    );
  });

  it("returns null for unknown slugs instead of falling back to mock data", async () => {
    expect(await data.getDestinationBySlug("does-not-exist")).toBeNull();
    expect(await data.getJourneyBySlug("does-not-exist")).toBeNull();
  });

  it("schema-only inquiry models exist and accept no seed rows", async () => {
    expect(await prisma.conciergeInquiry.count()).toBe(0);
    expect(await prisma.inquiryRateLimit.count()).toBe(0);
  });
});
