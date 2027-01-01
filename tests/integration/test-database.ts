import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PrismaClient } from "@/generated/prisma/client";
import { seedCanonicalData } from "@/prisma/seed-data";

/**
 * Integration-test database safety (M2 review M2-02, round 2).
 *
 * The suite may run ONLY against a dedicated test database, and it must
 * never destructively reset a database it does not exclusively own:
 *
 * - `assertDedicatedTestDatabase` requires the database name to contain
 *   "test" and to differ from the runtime `DATABASE_URL` under normalized
 *   connection-URL identity (protocol `postgres:`/`postgresql:` unified,
 *   default PostgreSQL port 5432 applied, host case-insensitive, query
 *   parameters such as `?schema=` ignored). The runtime URL is loaded the
 *   same way as everywhere else (`dotenv/config`, imported by the suite
 *   before any environment is read).
 * - `bootstrapTestDatabase` inspects the `public` schema first:
 *   - EMPTY (no user relations): applies the committed migration, writes
 *     an ownership marker table, and seeds. This suite created everything
 *     that exists afterwards.
 *   - OWNED (exactly the canonical tables plus the marker): the database
 *     is provably the one a previous suite run bootstrapped from empty.
 *     Only row deletions in the known content/inquiry tables are allowed,
 *     followed by re-seeding. No schema or table is ever dropped.
 *   - FOREIGN (anything else, including a database with pre-existing
 *     tables and no marker): bootstrap refuses and touches nothing.
 *
 * There is deliberately no `DROP SCHEMA` / `DROP TABLE` anywhere here.
 */

export const TEST_BOOTSTRAP_MARKER_TABLE = "_aurel_test_bootstrap";

/** Tables created by the committed migration (quoted, case-sensitive). */
export const CANONICAL_TEST_TABLES = [
  "ConciergeInquiry",
  "Destination",
  "InquiryRateLimit",
  "ItineraryItem",
  "Journey",
] as const;

export type TestDatabaseState = "empty" | "owned" | "foreign";

export interface DatabaseIdentity {
  host: string;
  port: number;
  database: string;
}

/**
 * Normalized identity of the database a connection URL points at. Two URLs
 * identify the same database when host (case-insensitive; percent-decoded
 * so unix-socket directories compare equal), effective port (explicit, or
 * the PostgreSQL default 5432), and database name all match. Credentials
 * and query parameters do not distinguish databases, so they are ignored —
 * the safe direction for the isolation guard.
 */
export function parseDatabaseIdentity(url: string): DatabaseIdentity {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`Invalid database connection URL: ${url}`);
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error(
      `Unsupported database URL protocol "${parsed.protocol}"; expected postgres:/postgresql:.`,
    );
  }
  const database = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!database) {
    throw new Error(`Database connection URL has no database name: ${url}`);
  }
  return {
    host: decodeURIComponent(parsed.hostname).toLowerCase(),
    port: parsed.port ? Number(parsed.port) : 5432,
    database,
  };
}

export function sameDatabase(a: string, b: string): boolean {
  const left = parseDatabaseIdentity(a);
  const right = parseDatabaseIdentity(b);
  return (
    left.host === right.host && left.port === right.port && left.database === right.database
  );
}

/**
 * Guard: TEST_DATABASE_URL must name a dedicated `*test*` database and
 * must not be the runtime database (under normalized identity). Throws
 * before anything connects when the guard fails.
 */
export function assertDedicatedTestDatabase(
  testDatabaseUrl: string | undefined,
  runtimeDatabaseUrl: string | undefined,
): void {
  if (!testDatabaseUrl) {
    throw new Error(
      "TEST_DATABASE_URL is not set. Refusing to guess: point it at a dedicated test database, e.g. TEST_DATABASE_URL=postgresql://.../aurel_test.",
    );
  }
  const testIdentity = parseDatabaseIdentity(testDatabaseUrl);
  if (!/test/i.test(testIdentity.database)) {
    throw new Error(
      `TEST_DATABASE_URL must point to a dedicated test database (name containing "test"); got "${testIdentity.database}". Refusing to bootstrap a non-test database.`,
    );
  }
  if (runtimeDatabaseUrl && sameDatabase(testDatabaseUrl, runtimeDatabaseUrl)) {
    throw new Error(
      "TEST_DATABASE_URL points at the same database as DATABASE_URL (normalized host/port/database identity). Integration tests must use a dedicated test database; refusing to proceed.",
    );
  }
}

/** Classify the user relations present in `public` for bootstrap safety. */
export function classifyTestDatabase(objects: readonly string[]): TestDatabaseState {
  if (objects.length === 0) return "empty";
  const owned = [...CANONICAL_TEST_TABLES, TEST_BOOTSTRAP_MARKER_TABLE].sort();
  const actual = [...objects].sort();
  if (actual.length === owned.length && actual.every((name, index) => name === owned[index])) {
    return "owned";
  }
  return "foreign";
}

async function listPublicRelations(prisma: PrismaClient): Promise<string[]> {
  const rows = await prisma.$queryRawUnsafe<{ relname: string }[]>(
    `SELECT relname FROM pg_class
     WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p', 'v', 'm')
     ORDER BY relname`,
  );
  return rows.map((row) => row.relname);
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

async function clearSuiteOwnedRows(prisma: PrismaClient): Promise<void> {
  // Only reachable when classifyTestDatabase proved the database contains
  // exactly the objects a previous suite run created from empty. Row
  // deletions only — never DROP — in FK-safe order.
  await prisma.itineraryItem.deleteMany();
  await prisma.conciergeInquiry.deleteMany();
  await prisma.inquiryRateLimit.deleteMany();
  await prisma.journey.deleteMany();
  await prisma.destination.deleteMany();
}

/**
 * Bootstrap the dedicated test database, or refuse without touching it.
 * Returns how the database was prepared so tests can assert the path.
 */
export async function bootstrapTestDatabase(
  prisma: PrismaClient,
): Promise<"created-empty" | "reused-owned"> {
  const objects = await listPublicRelations(prisma);
  const state = classifyTestDatabase(objects);

  if (state === "foreign") {
    throw new Error(
      `Refusing to bootstrap test database: it already contains objects not created by this integration suite (${objects.join(", ")}). ` +
        "The suite never drops or alters a pre-existing database. Recreate the dedicated test database empty, or point TEST_DATABASE_URL at an empty dedicated test database.",
    );
  }

  if (state === "owned") {
    const markers = await prisma.$queryRawUnsafe<{ count: bigint }[]>(
      `SELECT count(*) AS count FROM "${TEST_BOOTSTRAP_MARKER_TABLE}"`,
    );
    if (markers[0]?.count !== 1n) {
      throw new Error(
        `Refusing to bootstrap test database: ownership marker "${TEST_BOOTSTRAP_MARKER_TABLE}" does not contain exactly one bootstrap record, so ownership cannot be proven. Recreate the dedicated test database empty.`,
      );
    }
    await clearSuiteOwnedRows(prisma);
    await seedCanonicalData(prisma);
    return "reused-owned";
  }

  // Empty: this run creates every object that will exist afterwards.
  await applyMigrationSql(prisma);
  await prisma.$executeRawUnsafe(
    `CREATE TABLE "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton" boolean PRIMARY KEY, "bootstrapped_at" timestamptz NOT NULL DEFAULT now(), "suite" text NOT NULL)`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton", "suite") VALUES (true, 'aurel-integration')`,
  );
  await seedCanonicalData(prisma);
  return "created-empty";
}
