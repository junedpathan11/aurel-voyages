import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { seedCanonicalData } from "./seed-data";

/**
 * Normal, non-destructive seed. Requires the generated Prisma client
 * (`npm run db:seed` / `npm run db:setup` run `prisma generate` first).
 * Upserts the canonical dataset and verifies exact counts inside one
 * transaction; unexpected existing data makes the seed fail and roll back
 * without deleting anything (see `prisma/seed-data.ts`). Use the explicit
 * `npm run db:reset` operation only when discarding existing content rows
 * is intended.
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
  const counts = await seedCanonicalData(prisma);
  console.log(
    `Seeded ${counts.destinations} destinations, ${counts.journeys} journeys and ${counts.itineraryItems} itinerary items.`,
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
