import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { destinations, journeys } from "../lib/content";

/**
 * Deterministic, repeatable seed for the canonical M2 dataset.
 *
 * Source of truth for ids/slugs/titles/styles/durations is `lib/content.ts`
 * (seed-only; runtime pages read PostgreSQL via `lib/data.ts`). Every record
 * is upserted by its canonical id, itinerary items by their
 * (journeyId, dayNumber) unique key, and any non-canonical destination or
 * journey rows are pruned afterwards so re-running this seed always leaves
 * exactly four destinations and six journeys. Running it twice against the
 * same database creates no duplicates and changes no counts.
 */

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env and set a PostgreSQL connection string before seeding.",
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  await prisma.$transaction(async (tx) => {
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
          galleryImages: journey.galleryImages.map((image) => ({ src: image.src, alt: image.alt, caption: image.caption })),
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
          galleryImages: journey.galleryImages.map((image) => ({ src: image.src, alt: image.alt, caption: image.caption })),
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

    // Prune anything outside the canonical dataset so the seeded state is
    // exact even when run against a previously-populated database. Journey
    // rows are removed first because destinations are RESTRICT-ed by FK.
    const canonicalJourneyIds = journeys.map((journey) => journey.id);
    const canonicalDestinationIds = destinations.map((destination) => destination.id);
    await tx.journey.deleteMany({ where: { id: { notIn: canonicalJourneyIds } } });
    await tx.destination.deleteMany({ where: { id: { notIn: canonicalDestinationIds } } });
  });

  const [destinationCount, journeyCount, itineraryCount] = await Promise.all([
    prisma.destination.count(),
    prisma.journey.count(),
    prisma.itineraryItem.count(),
  ]);
  const expectedItineraryCount = journeys.reduce(
    (total, journey) => total + journey.itinerary.length,
    0,
  );

  if (
    destinationCount !== destinations.length ||
    journeyCount !== journeys.length ||
    itineraryCount !== expectedItineraryCount
  ) {
    throw new Error(
      `Seed verification failed: expected ${destinations.length} destinations, ${journeys.length} journeys and ${expectedItineraryCount} itinerary items; found ${destinationCount}, ${journeyCount} and ${itineraryCount}.`,
    );
  }

  console.log(
    `Seeded ${destinationCount} destinations, ${journeyCount} journeys and ${itineraryCount} itinerary items.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
