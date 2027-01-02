import type { Prisma, PrismaClient } from "../generated/prisma/client";
import { destinations, journeys } from "../lib/content";
import { destinationEditorial, journeyEditorial } from "../lib/editorial";

/**
 * Canonical seed logic shared by the normal seed (`prisma/seed.ts`) and the
 * explicit reset operation (`prisma/reset.ts`).
 *
 * Safety contracts (M2 review M2-02):
 * - Normal seed (`seedCanonicalData`): upserts run inside ONE transaction
 *   together with integrity verification. If the database contains
 *   unexpected non-canonical destinations, journeys or itinerary items,
 *   verification fails *inside* the transaction and the whole seed rolls
 *   back: no partial changes are committed and no existing data is deleted
 *   or pruned. The error directs operators to the explicit reset operation.
 * - Explicit reset (`resetCanonicalData`): deletion, re-seeding and
 *   integrity verification happen inside ONE transaction. Any failure —
 *   including a foreign-key rejection or verification mismatch — rolls
 *   back every delete and upsert, leaving the database exactly as it was.
 *   Inquiry tables are not content tables and are never touched by reset.
 * - Re-running the normal seed against a canonical database is
 *   idempotent: upserts by canonical id / (journeyId, dayNumber) create
 *   no duplicates.
 */

export interface SeedCounts {
  destinations: number;
  journeys: number;
  itineraryItems: number;
}

/**
 * Editorial records are mandatory seed input: a canonical destination or
 * journey without editorial content fails the seed instead of writing empty
 * JSON silently.
 */
function editorialFor<T>(records: Readonly<Record<string, T>>, id: string): T {
  const record = records[id];
  if (!record) {
    throw new Error(`Missing M4.5A editorial content for canonical record "${id}".`);
  }
  return record;
}

/** Plain JSON-serialisable copy for Prisma Json columns. */
function toJson<T extends object>(value: T): Prisma.InputJsonObject {
  return { ...value } as Prisma.InputJsonObject;
}

export const EXPECTED_SEED_COUNTS: SeedCounts = {
  destinations: destinations.length,
  journeys: journeys.length,
  itineraryItems: journeys.reduce((total, journey) => total + journey.itinerary.length, 0),
};

/**
 * Upsert the canonical dataset and verify exact counts. Must run inside a
 * transaction supplied by the caller (see the exported wrappers below);
 * any throw rolls the caller's transaction back in full.
 */
async function applyCanonicalSeed(tx: Prisma.TransactionClient): Promise<SeedCounts> {
  for (const [index, destination] of destinations.entries()) {
    await tx.destination.upsert({
      where: { id: destination.id },
      create: {
        id: destination.id,
        slug: destination.slug,
        name: destination.name,
        country: destination.country,
        region: destination.region,
        tagline: destination.tagline,
        description: destination.description,
        image: destination.image,
        imageAlt: destination.imageAlt,
        secondaryImage: destination.secondaryImage ?? null,
        secondaryImageAlt: destination.secondaryImageAlt ?? null,
        travelSeasons: editorialFor(destinationEditorial, destination.id).travelSeasons.map(toJson),
        highlights: editorialFor(destinationEditorial, destination.id).highlights.map(toJson),
        signatureExperiences: editorialFor(destinationEditorial, destination.id).signatureExperiences.map(toJson),
        sortOrder: index,
      },
      update: {
        slug: destination.slug,
        name: destination.name,
        country: destination.country,
        region: destination.region,
        tagline: destination.tagline,
        description: destination.description,
        image: destination.image,
        imageAlt: destination.imageAlt,
        secondaryImage: destination.secondaryImage ?? null,
        secondaryImageAlt: destination.secondaryImageAlt ?? null,
        travelSeasons: editorialFor(destinationEditorial, destination.id).travelSeasons.map(toJson),
        highlights: editorialFor(destinationEditorial, destination.id).highlights.map(toJson),
        signatureExperiences: editorialFor(destinationEditorial, destination.id).signatureExperiences.map(toJson),
        sortOrder: index,
      },
    });
  }

  for (const [index, journey] of journeys.entries()) {
    await tx.journey.upsert({
      where: { id: journey.id },
      create: {
        id: journey.id,
        slug: journey.slug,
        destinationId: journey.destinationId,
        title: journey.title,
        summary: journey.summary,
        overview: journey.overview,
        durationDays: journey.durationDays,
        nights: journey.nights,
        style: journey.style,
        featured: journey.featured ?? false,
        featuredMetadata: journey.featuredMetadata ?? null,
        image: journey.image,
        imageAlt: journey.imageAlt,
        galleryImages: journey.galleryImages.map((image) => ({
          src: image.src,
          alt: image.alt,
          caption: image.caption,
        })),
        characteristics: editorialFor(journeyEditorial, journey.id).characteristics.map(toJson),
        illustrativeStays: editorialFor(journeyEditorial, journey.id).illustrativeStays.map(toJson),
        sortOrder: index,
      },
      update: {
        slug: journey.slug,
        destinationId: journey.destinationId,
        title: journey.title,
        summary: journey.summary,
        overview: journey.overview,
        durationDays: journey.durationDays,
        nights: journey.nights,
        style: journey.style,
        featured: journey.featured ?? false,
        featuredMetadata: journey.featuredMetadata ?? null,
        image: journey.image,
        imageAlt: journey.imageAlt,
        galleryImages: journey.galleryImages.map((image) => ({
          src: image.src,
          alt: image.alt,
          caption: image.caption,
        })),
        characteristics: editorialFor(journeyEditorial, journey.id).characteristics.map(toJson),
        illustrativeStays: editorialFor(journeyEditorial, journey.id).illustrativeStays.map(toJson),
        sortOrder: index,
      },
    });

    for (const day of journey.itinerary) {
      await tx.itineraryItem.upsert({
        where: {
          journeyId_dayNumber: {
            journeyId: journey.id,
            dayNumber: day.dayNumber,
          },
        },
        create: {
          journeyId: journey.id,
          dayNumber: day.dayNumber,
          title: day.title,
          description: day.description,
        },
        update: {
          title: day.title,
          description: day.description,
        },
      });
    }
  }

  // Integrity verification INSIDE the caller's transaction. Any mismatch
  // throws and rolls back every change made above, leaving the database
  // exactly as it was before the operation ran.
  const [destinationCount, journeyCount, itineraryCount] = await Promise.all([
    tx.destination.count(),
    tx.journey.count(),
    tx.itineraryItem.count(),
  ]);

  const itemsPerJourney = await tx.itineraryItem.groupBy({
    by: ["journeyId"],
    _count: { _all: true },
  });
  const countByJourneyId = new Map(
    itemsPerJourney.map((row) => [row.journeyId, row._count._all]),
  );
  const itineraryMismatch = journeys.find(
    (journey) => countByJourneyId.get(journey.id) !== journey.itinerary.length,
  );

  if (
    destinationCount !== EXPECTED_SEED_COUNTS.destinations ||
    journeyCount !== EXPECTED_SEED_COUNTS.journeys ||
    itineraryCount !== EXPECTED_SEED_COUNTS.itineraryItems ||
    itineraryMismatch
  ) {
    throw new Error(
      `Seed verification failed inside the transaction: expected ${EXPECTED_SEED_COUNTS.destinations} destinations, ${EXPECTED_SEED_COUNTS.journeys} journeys and ${EXPECTED_SEED_COUNTS.itineraryItems} itinerary items, found ${destinationCount}, ${journeyCount} and ${itineraryCount}` +
        (itineraryMismatch
          ? `, with an itinerary count mismatch for journey "${itineraryMismatch.id}"`
          : "") +
        `. No changes were committed. This database contains unexpected data that the normal seed will not delete; ` +
        `inspect it, or use the explicit destructive reset operation (npm run db:reset) if discarding it is intended.`,
    );
  }

  return {
    destinations: destinationCount,
    journeys: journeyCount,
    itineraryItems: itineraryCount,
  };
}

/**
 * Normal seed: non-destructive. Upserts canonical data and verifies exact
 * counts in one transaction; unexpected data aborts with full rollback.
 */
export async function seedCanonicalData(prisma: PrismaClient): Promise<SeedCounts> {
  return prisma.$transaction(async (tx) => applyCanonicalSeed(tx));
}

/**
 * Explicit reset core: deletes all Destination/Journey/ItineraryItem rows,
 * re-seeds the canonical dataset and verifies exact counts — all inside ONE
 * transaction. Any failure rolls back everything, so the database is never
 * left empty or partially reseeded. Callers gate this behind explicit
 * confirmation (`prisma/reset.ts`); it is never invoked by the normal seed.
 */
export async function resetCanonicalData(prisma: PrismaClient): Promise<SeedCounts> {
  return prisma.$transaction(async (tx) => {
    await tx.itineraryItem.deleteMany();
    await tx.journey.deleteMany();
    await tx.destination.deleteMany();
    return applyCanonicalSeed(tx);
  });
}
