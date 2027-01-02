import { config as loadDotenv } from "dotenv";
import { defineConfig } from "prisma/config";

// Ordinary Prisma commands retain the documented `.env`/`DATABASE_URL`
// behavior. An isolated E2E child is different: it carries an explicit run ID
// and E2E_DATABASE_URL, and must never fall back to a runtime `.env` URL.
const e2eRun = process.env.E2E_RUN_ID?.trim();
if (!e2eRun) loadDotenv();

const databaseUrl = e2eRun ? process.env.E2E_DATABASE_URL : process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    e2eRun
      ? "E2E_DATABASE_URL is required for an isolated Prisma command."
      : "DATABASE_URL is required for Prisma commands; see .env.example.",
  );
}

/**
 * Prisma 7 configuration. DATABASE_URL is required for migration, seed and
 * build-time prerendering commands; see `.env.example` and README.
 */
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: databaseUrl,
  },
});
