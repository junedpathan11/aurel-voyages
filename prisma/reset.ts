import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { seedCanonicalData } from "./seed-data";

/**
 * EXPLICIT DESTRUCTIVE RESET — not part of normal setup.
 *
 * Deletes all Destination/Journey/ItineraryItem rows and then re-seeds the
 * canonical dataset. This exists solely for databases that contain
 * unexpected data which makes the safe seed fail. It is never run
 * implicitly by `db:seed` or `db:setup`.
 *
 * Requires BOTH a migrated database and an explicit confirmation:
 *   npm run db:reset -- --confirm
 * or
 *   ALLOW_DB_RESET=1 npm run db:reset
 */

const confirmed =
  process.argv.includes("--confirm") || process.env.ALLOW_DB_RESET === "1";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Copy .env.example to .env and set a PostgreSQL connection string before resetting.",
  );
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  if (!confirmed) {
    throw new Error(
      "Refusing to reset without explicit confirmation. This deletes all Destination, Journey and ItineraryItem rows. " +
        "Re-run with `npm run db:reset -- --confirm` (or ALLOW_DB_RESET=1) only if discarding the existing content data is intended.",
    );
  }

  console.warn(
    "Explicit reset confirmed: deleting all Destination, Journey and ItineraryItem rows, then re-seeding canonical demo content.",
  );

  await prisma.$transaction(async (tx) => {
    await tx.itineraryItem.deleteMany();
    await tx.journey.deleteMany();
    await tx.destination.deleteMany();
  });

  const counts = await seedCanonicalData(prisma);
  console.log(
    `Reset complete. Seeded ${counts.destinations} destinations, ${counts.journeys} journeys and ${counts.itineraryItems} itinerary items.`,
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
