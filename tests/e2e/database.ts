import "dotenv/config";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { EXPECTED_SEED_COUNTS } from "@/prisma/seed-data";
import {
  assertDedicatedTestDatabase,
  assertE2ETestDatabaseOwnership,
  bootstrapE2ETestDatabase,
  sameDatabase,
} from "../integration/test-database";
import {
  deriveRateLimitKey,
  requireRateLimitSecret,
} from "@/lib/rate-limit";
import { resolveE2EConfig, type E2EConfig } from "./config";

interface RunRecord {
  type: "run";
  runId: string;
  databaseUrl: string;
  secret: string;
  startedAt: string;
}

interface IdentityRecord {
  type: "identity";
  identity: string;
}

interface SyntheticEmailRecord {
  type: "synthetic-email";
  identity: string;
  email: string;
}

type StateRecord = RunRecord | IdentityRecord | SyntheticEmailRecord;

function clientFor(databaseUrl: string): PrismaClient {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });
}

async function assertCanonicalContent(prisma: PrismaClient): Promise<void> {
  const [destinations, journeys, itineraryItems] = await Promise.all([
    prisma.destination.count(),
    prisma.journey.count(),
    prisma.itineraryItem.count(),
  ]);
  if (
    destinations !== EXPECTED_SEED_COUNTS.destinations ||
    journeys !== EXPECTED_SEED_COUNTS.journeys ||
    itineraryItems !== EXPECTED_SEED_COUNTS.itineraryItems
  ) {
    throw new Error(
      `E2E database canonical content is not intact (found ${destinations}/${journeys}/${itineraryItems}); refusing browser writes.`,
    );
  }
}

async function assertNoInquiryState(prisma: PrismaClient): Promise<void> {
  const [inquiries, rateLimits] = await Promise.all([
    prisma.conciergeInquiry.count(),
    prisma.inquiryRateLimit.count(),
  ]);
  if (inquiries !== 0 || rateLimits !== 0) {
    throw new Error(
      `E2E database already contains ${inquiries} inquiry and ${rateLimits} rate-limit rows. Refusing to guess which records are synthetic; use a fresh dedicated E2E database.`,
    );
  }
}

async function prepareDatabase(
  config: E2EConfig,
  requireEmptyInquiryTables: boolean,
): Promise<void> {
  const prisma = clientFor(config.databaseUrl);
  try {
    // This inspects relations and ownership before any browser request can
    // write. Empty databases are migrated/seeded; owned databases are only
    // inspected, never reset by the E2E lifecycle.
    await bootstrapE2ETestDatabase(prisma);
    await assertCanonicalContent(prisma);
    if (requireEmptyInquiryTables) await assertNoInquiryState(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

/** Prepare the isolated database used by the production build. */
export async function prepareE2EForBuild(): Promise<E2EConfig> {
  const config = resolveE2EConfig();
  await prepareDatabase(config, false);
  return config;
}

/** Prepare and register a run before the loopback server starts listening. */
export async function prepareE2EForServer(): Promise<E2EConfig> {
  const config = resolveE2EConfig();
  await prepareDatabase(config, true);
  const run: RunRecord = {
    type: "run",
    runId: config.runId,
    databaseUrl: config.databaseUrl,
    secret: config.secret,
    startedAt: new Date().toISOString(),
  };
  // The state is a local, owner-only, run-specific NDJSON file. It contains a
  // test-only secret and registered identities/emails; it is removed after cleanup.
  writeFileSync(config.stateFile, `${JSON.stringify(run)}\n`, { flag: "wx", mode: 0o600 });
  return config;
}

function readState(stateFile: string): StateRecord[] {
  return readFileSync(stateFile, "utf8")
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => JSON.parse(line) as StateRecord);
}

/**
 * Remove only rows belonging to this run's registered synthetic identities.
 * Any unrecognized inquiry/rate-limit row is left untouched and causes an
 * explicit cleanup error instead of being silently deleted.
 */
export async function cleanupE2E(): Promise<void> {
  const stateFile = process.env.E2E_STATE_FILE;
  if (!stateFile || !existsSync(stateFile)) return;

  const records = readState(stateFile);
  const run = records.find((record): record is RunRecord => record.type === "run");
  if (!run) throw new Error("E2E run state is missing its run record; refusing cleanup.");
  if (process.env.E2E_RUN_ID && process.env.E2E_RUN_ID !== run.runId) {
    throw new Error("E2E run identity changed during the test run; refusing cleanup.");
  }
  if (process.env.E2E_DATABASE_URL && process.env.E2E_DATABASE_URL !== run.databaseUrl) {
    throw new Error("E2E database changed during the test run; refusing cleanup.");
  }

  const runtimeDatabaseUrl = process.env.E2E_RUNTIME_DATABASE_URL ?? process.env.DATABASE_URL;
  assertDedicatedTestDatabase(run.databaseUrl, runtimeDatabaseUrl, "E2E_DATABASE_URL");
  const integrationDatabaseUrl =
    process.env.E2E_INTEGRATION_DATABASE_URL ?? process.env.TEST_DATABASE_URL;
  if (integrationDatabaseUrl && sameDatabase(run.databaseUrl, integrationDatabaseUrl)) {
    throw new Error("E2E and integration databases are not distinct; refusing cleanup.");
  }
  requireRateLimitSecret({ RATE_LIMIT_SECRET: run.secret });

  const identities = new Set(
    records.flatMap((record) => (record.type === "identity" ? [record.identity] : [])),
  );
  const syntheticEmails = new Set(
    records.flatMap((record) =>
      record.type === "synthetic-email" && identities.has(record.identity)
        ? [record.email]
        : [],
    ),
  );
  const prisma = clientFor(run.databaseUrl);
  try {
    // Re-prove ownership without bootstrap or any DDL/row reset.
    await assertE2ETestDatabaseOwnership(prisma);
    const [inquiries, rateLimits] = await Promise.all([
      prisma.conciergeInquiry.findMany({ select: { id: true, email: true } }),
      prisma.inquiryRateLimit.findMany({ select: { key: true, windowStart: true } }),
    ]);
    const syntheticInquiryIds = inquiries
      .filter((row) => syntheticEmails.has(row.email))
      .map((row) => row.id);
    const syntheticRateLimitKeys = rateLimits.flatMap((row) =>
      [...identities].some(
        (identity) =>
          deriveRateLimitKey(identity, row.windowStart, run.secret) === row.key,
      )
        ? [row.key]
        : [],
    );

    await prisma.$transaction(async (tx) => {
      if (syntheticInquiryIds.length > 0) {
        await tx.conciergeInquiry.deleteMany({
          where: { id: { in: syntheticInquiryIds } },
        });
      }
      if (syntheticRateLimitKeys.length > 0) {
        await tx.inquiryRateLimit.deleteMany({
          where: { key: { in: syntheticRateLimitKeys } },
        });
      }
    });

    const [remainingInquiries, remainingRateLimits] = await Promise.all([
      prisma.conciergeInquiry.count(),
      prisma.inquiryRateLimit.count(),
    ]);
    if (remainingInquiries !== 0 || remainingRateLimits !== 0) {
      throw new Error(
        `E2E cleanup found unrecognized rows (${remainingInquiries} inquiries, ${remainingRateLimits} rate-limit rows). They were left untouched; inspect the dedicated E2E database.`,
      );
    }
    unlinkSync(stateFile);
  } finally {
    await prisma.$disconnect();
  }
}
