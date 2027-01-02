import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parse as parsePgConnectionString } from "pg-connection-string";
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
 *   connection-URL identity. The installed `pg-connection-string` parser
 *   supplies effective host/port/database values, including strict single
 *   host/port query overrides; protocol aliases, the default port, host case
 *   and loopback aliases are normalized conservatively. Duplicate, malformed,
 *   empty, credential, session and TLS overrides fail closed with sanitized
 *   errors. The runtime URL is loaded the same way as everywhere else
 *   (`dotenv/config`, imported by the suite before any environment is read).
 * - `bootstrapTestDatabase` inspects the `public` schema first:
 *   - EMPTY (no user relations): applies the committed migration, writes
 *     an ownership marker table, and seeds. This suite created everything
 *     that exists afterwards.
 *   - OWNED (exactly the canonical tables plus the marker): the database
 *     must contain exactly one `aurel-integration` marker row before any
 *     deletion or reseeding. Only row deletions in the known content/inquiry
 *     tables are allowed, followed by re-seeding. No schema or table is ever
 *     dropped.
 *   - FOREIGN (anything else, including a database with pre-existing
 *     tables and no marker): bootstrap refuses and touches nothing.
 *
 * There is deliberately no `DROP SCHEMA` / `DROP TABLE` anywhere here.
 */

export const TEST_BOOTSTRAP_MARKER_TABLE = "_aurel_test_bootstrap";
export const INTEGRATION_TEST_SUITE = "aurel-integration";
export const E2E_TEST_SUITE = "aurel-e2e";

const INVALID_DATABASE_URL_MESSAGE =
  "Invalid database connection URL; expected a valid PostgreSQL URL with a database name.";
const UNSAFE_DATABASE_OVERRIDE_MESSAGE =
  "Database connection URL contains duplicate, ambiguous, or unsafe target/session/TLS overrides; refusing to continue.";
// `schema` is Prisma's non-driver query option. Host and port are the only
// driver target overrides accepted by the isolation guard. Everything else
// can change credentials, session state, TLS, or which tables are visible.
const ALLOWED_DATABASE_QUERY_PARAMETERS = new Set(["host", "port", "schema"]);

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

function invalidDatabaseUrl(): Error {
  // Deliberately do not interpolate the input or a parser error: either can
  // contain a username, password, or the complete connection URL.
  return new Error(INVALID_DATABASE_URL_MESSAGE);
}

function unsafeDatabaseOverride(): Error {
  return new Error(UNSAFE_DATABASE_OVERRIDE_MESSAGE);
}

function assertSafeUrlText(url: string): void {
  if (
    typeof url !== "string" ||
    url.length === 0 ||
    /[\u0000-\u0020\u007f]/.test(url)
  ) {
    throw invalidDatabaseUrl();
  }
  // The driver repairs some malformed percent escapes. Reject them here so
  // malformed credentials cannot be silently normalized into a different
  // connection string.
  for (let index = 0; index < url.length; index += 1) {
    if (url[index] === "%") {
      if (!/^[0-9a-fA-F]{2}$/.test(url.slice(index + 1, index + 3))) {
        throw invalidDatabaseUrl();
      }
      index += 2;
    }
  }
  try {
    // Also reject invalid UTF-8 percent sequences, which the driver can
    // otherwise repair into replacement characters.
    decodeURIComponent(url);
  } catch {
    throw invalidDatabaseUrl();
  }
}

function assertValidHost(host: unknown): asserts host is string {
  if (
    typeof host !== "string" ||
    host.length === 0 ||
    host === "/" ||
    /[\s,\[\]\u0000-\u001f\u007f]/.test(host) ||
    (host.includes("/") && !host.startsWith("/"))
  ) {
    throw unsafeDatabaseOverride();
  }
}

function parsePort(value: unknown, defaultWhenEmpty: boolean): number {
  if (value === null || value === undefined || value === "") {
    if (defaultWhenEmpty) return 5432;
    throw unsafeDatabaseOverride();
  }
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    throw unsafeDatabaseOverride();
  }
  const port = Number(value);
  if (!Number.isSafeInteger(port) || port < 1 || port > 65_535) {
    throw unsafeDatabaseOverride();
  }
  return port;
}

function normalizeHost(host: string): string {
  // A Unix socket is local even when its directory differs from the usual
  // PostgreSQL socket directory. Treat all local socket aliases conservatively
  // as loopback so a socket URL cannot disguise the runtime target.
  if (host.startsWith("/")) return "loopback";
  const normalized = host.toLowerCase();
  return normalized === "localhost" ||
    normalized === "::1" ||
    /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(normalized)
    ? "loopback"
    : normalized;
}

/**
 * Normalized identity of the database a connection URL points at. The
 * installed pg-connection-string parser supplies the effective host, port and
 * database, including its query-override behavior. Only single, strict host
 * and port query overrides (plus Prisma's inert schema option) are accepted;
 * duplicate, empty, malformed, session, credential and TLS overrides fail
 * closed. Credentials do not distinguish databases. Loopback aliases and
 * local Unix sockets are normalized conservatively to the safe direction for
 * the isolation guard.
 */
export function parseDatabaseIdentity(url: string): DatabaseIdentity {
  assertSafeUrlText(url);
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw invalidDatabaseUrl();
  }
  if (parsed.protocol !== "postgres:" && parsed.protocol !== "postgresql:") {
    throw new Error("Unsupported database URL protocol; expected postgres: or postgresql:.");
  }
  if (parsed.hash) throw unsafeDatabaseOverride();

  const queryKeys = new Set<string>();
  for (const [key] of parsed.searchParams.entries()) {
    if (queryKeys.has(key) || !ALLOWED_DATABASE_QUERY_PARAMETERS.has(key)) {
      throw unsafeDatabaseOverride();
    }
    queryKeys.add(key);
  }

  const hostOverride = parsed.searchParams.get("host");
  const portOverride = parsed.searchParams.get("port");
  const schemaOverride = parsed.searchParams.get("schema");
  if (hostOverride !== null) assertValidHost(hostOverride);
  if (portOverride !== null) parsePort(portOverride, false);
  if (
    schemaOverride !== null &&
    (schemaOverride.length === 0 || /[\u0000-\u001f\u007f]/.test(schemaOverride))
  ) {
    throw unsafeDatabaseOverride();
  }

  // pg-connection-string has special handling for an encoded socket in the
  // authority when a host query override is also present. That combination is
  // ambiguous about the database path, so refuse it rather than guessing.
  const authorityHostname = parsed.hostname.replace(/^\[|\]$/g, "");
  if (hostOverride !== null && /^%2f/i.test(authorityHostname)) {
    throw unsafeDatabaseOverride();
  }

  let config: ReturnType<typeof parsePgConnectionString>;
  try {
    config = parsePgConnectionString(url);
  } catch {
    throw invalidDatabaseUrl();
  }
  assertValidHost(config.host);

  if (config.database === null || config.database === undefined || config.database === "") {
    throw new Error("Database connection URL has no database name.");
  }
  if (typeof config.database !== "string" || /[\u0000-\u001f\u007f]/.test(config.database)) {
    throw invalidDatabaseUrl();
  }
  const port = parsePort(config.port, true);
  return {
    host: normalizeHost(config.host),
    // node-postgres ignores the TCP port for a domain socket.
    port: config.host.startsWith("/") ? 5432 : port,
    database: config.database,
  };
}

export function sameDatabase(a: string, b: string): boolean {
  const left = parseDatabaseIdentity(a);
  const right = parseDatabaseIdentity(b);
  return (
    left.host === right.host && left.port === right.port && left.database === right.database
  );
}

/** Reject equivalent integration and E2E targets before either suite writes. */
export function assertDistinctSuiteDatabases(
  integrationDatabaseUrl: string | undefined,
  e2eDatabaseUrl: string | undefined,
): void {
  if (!integrationDatabaseUrl || !e2eDatabaseUrl) return;
  if (sameDatabase(integrationDatabaseUrl, e2eDatabaseUrl)) {
    throw new Error(
      "E2E_DATABASE_URL must differ from TEST_DATABASE_URL under normalized host/port/database identity. Browser and integration suites must not share records.",
    );
  }
}

/** Shared integration-suite entry guard, including the reciprocal E2E check. */
export function assertIntegrationTestDatabase(
  testDatabaseUrl: string | undefined,
  runtimeDatabaseUrl: string | undefined,
  e2eDatabaseUrl: string | undefined,
): void {
  assertDedicatedTestDatabase(testDatabaseUrl, runtimeDatabaseUrl);
  assertDistinctSuiteDatabases(testDatabaseUrl, e2eDatabaseUrl);
}

/**
 * Guard: TEST_DATABASE_URL must name a dedicated `*test*` database and
 * must not be the runtime database (under normalized identity). Throws
 * before anything connects when the guard fails.
 */
export function assertDedicatedTestDatabase(
  testDatabaseUrl: string | undefined,
  runtimeDatabaseUrl: string | undefined,
  variableName = "TEST_DATABASE_URL",
): void {
  if (!testDatabaseUrl) {
    throw new Error(
      `${variableName} is not set. Refusing to guess: point it at a dedicated test database whose name contains "test".`,
    );
  }
  const testIdentity = parseDatabaseIdentity(testDatabaseUrl);
  if (!/test/i.test(testIdentity.database)) {
    throw new Error(
      `${variableName} must point to a dedicated test database (name containing "test"). Refusing to bootstrap a non-test database.`,
    );
  }
  if (runtimeDatabaseUrl && sameDatabase(testDatabaseUrl, runtimeDatabaseUrl)) {
    throw new Error(
      `${variableName} points at the same database as DATABASE_URL (normalized host/port/database identity). Tests must use a dedicated test database; refusing to proceed.`,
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

export const INITIAL_MIGRATION_FOLDER = "20261231120000_init";

/** Committed migration folders in lexical (timestamp) order. */
export function listCommittedMigrationFolders(migrationsRoot = join(process.cwd(), "prisma/migrations")): string[] {
  return readdirSync(migrationsRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export interface ReviewedMigration {
  folder: string;
  /** SHA-256 of the exact committed migration.sql bytes (comments included). */
  sha256: string;
}

/**
 * Later migrations that may be replayed against an owned database. Each is
 * pinned to the SHA-256 of its reviewed bytes, so any edit (including an added
 * clause after an allowed statement) refuses the replay. Unreviewed folders are
 * refused as well.
 */
export const ADDITIVE_MIGRATION_ALLOWLIST: readonly ReviewedMigration[] = [
  {
    folder: "20270102120000_m4_5a_editorial_content",
    sha256: "cd0d2d679447f6815ea84a05512ba3f70c34a1c22717f4cbaf1b4e130c212c1d",
  },
];

/**
 * The only statement shape an owned-database replay may execute: a single
 * JSONB ADD COLUMN IF NOT EXISTS with the canonical default. Anchored at both
 * ends, so trailing clauses (for example `, DROP COLUMN ...`) never match.
 */
const ADDITIVE_STATEMENT =
  /^ALTER TABLE "(Destination|Journey)" ADD COLUMN IF NOT EXISTS "[A-Za-z]+" JSONB NOT NULL DEFAULT '\[\]'$/;

/** Remove `--` line comments (migration headers) before statement splitting. */
export function stripSqlLineComments(sql: string): string {
  return sql
    .split("\n")
    .filter((line) => !line.trimStart().startsWith("--"))
    .join("\n");
}

/** Split a committed migration into trimmed statements (no literal semicolons exist). */
export function splitMigrationStatements(sql: string): string[] {
  return stripSqlLineComments(sql)
    .split(";")
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

export function sha256Hex(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

/**
 * Validate every later migration before any statement is executed, and return
 * the full ordered plan. Throws on an unreviewed folder, a changed file (hash
 * mismatch), or any statement that is not exactly the reviewed shape.
 */
export function planAdditiveMigrations(
  folders: readonly string[],
  readSql: (folder: string) => string,
  allowlist: readonly ReviewedMigration[] = ADDITIVE_MIGRATION_ALLOWLIST,
): string[] {
  const later = folders.filter((folder) => folder !== INITIAL_MIGRATION_FOLDER);
  const reviewedFolders = allowlist.map((entry) => entry.folder);
  const unreviewed = later.filter((folder) => !reviewedFolders.includes(folder));
  if (unreviewed.length > 0) {
    throw new Error(
      `Refusing to replay unreviewed migrations onto an owned test database: ${unreviewed.join(", ")}. No records were changed.`,
    );
  }
  const plan: string[] = [];
  for (const folder of later) {
    const raw = readSql(folder);
    const pinned = allowlist.find((entry) => entry.folder === folder);
    if (!pinned || sha256Hex(raw) !== pinned.sha256) {
      throw new Error(
        `Refusing to replay migration ${folder}: its contents differ from the reviewed copy. No records were changed.`,
      );
    }
    for (const statement of splitMigrationStatements(raw)) {
      if (!ADDITIVE_STATEMENT.test(statement)) {
        throw new Error(
          `Refusing to replay migration ${folder}: a statement is not the reviewed additive shape. No records were changed.`,
        );
      }
      plan.push(statement);
    }
  }
  return plan;
}

/** Back-compat assertion wrapper used by the unit tests. */
export function assertAdditiveMigrationSet(
  folders: readonly string[],
  readSql: (folder: string) => string,
  allowlist?: readonly ReviewedMigration[],
): void {
  planAdditiveMigrations(folders, readSql, allowlist);
}

const defaultReadSql = (folder: string) =>
  readFileSync(join(process.cwd(), "prisma/migrations", folder, "migration.sql"), "utf8");

/**
 * Apply committed migration SQL. Empty databases receive every migration in
 * order (`includeInitial: true`). Owned databases receive ONLY the reviewed
 * additive plan: it is fully validated first, so a rejected migration performs
 * no writes at all.
 */
export async function applyMigrationSql(
  prisma: { $executeRawUnsafe: (query: string) => Promise<unknown> },
  options: { includeInitial: boolean },
  io: {
    readSql?: (folder: string) => string;
    allowlist?: readonly ReviewedMigration[];
  } = {},
): Promise<void> {
  const readSql = io.readSql ?? defaultReadSql;
  const all = listCommittedMigrationFolders();
  if (!options.includeInitial) {
    const plan = planAdditiveMigrations(all, readSql, io.allowlist);
    for (const statement of plan) {
      await prisma.$executeRawUnsafe(statement);
    }
    return;
  }
  for (const folder of all) {
    for (const statement of splitMigrationStatements(readSql(folder))) {
      await prisma.$executeRawUnsafe(statement);
    }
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
    const markers = await prisma.$queryRawUnsafe<{ suite: string }[]>(
      `SELECT "suite" FROM "${TEST_BOOTSTRAP_MARKER_TABLE}"`,
    );
    if (markers.length !== 1 || markers[0]?.suite !== INTEGRATION_TEST_SUITE) {
      throw new Error(
        `Refusing to bootstrap test database: ownership marker "${TEST_BOOTSTRAP_MARKER_TABLE}" does not contain exactly one ${INTEGRATION_TEST_SUITE} record. The database was not created by the integration suite; no records were changed.`,
      );
    }
    // This is deliberately after the exact suite-marker check: an E2E-owned
    // or otherwise unrecognized marker must refuse before any delete/reseed.
    // Later additive migrations are idempotent (ADD COLUMN IF NOT EXISTS) and
    // never drop or rewrite rows; the canonical upsert then restores editorial
    // columns for the reused canonical rows.
    await applyMigrationSql(prisma, { includeInitial: false });
    await clearSuiteOwnedRows(prisma);
    await seedCanonicalData(prisma);
    return "reused-owned";
  }

  // Empty: this run creates every object that will exist afterwards.
  await applyMigrationSql(prisma, { includeInitial: true });
  await prisma.$executeRawUnsafe(
    `CREATE TABLE "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton" boolean PRIMARY KEY, "bootstrapped_at" timestamptz NOT NULL DEFAULT now(), "suite" text NOT NULL)`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton", "suite") VALUES (true, '${INTEGRATION_TEST_SUITE}')`,
  );
  await seedCanonicalData(prisma);
  return "created-empty";
}

async function assertE2EOwnershipMarker(prisma: PrismaClient): Promise<void> {
  const markers = await prisma.$queryRawUnsafe<{ suite: string }[]>(
    `SELECT "suite" FROM "${TEST_BOOTSTRAP_MARKER_TABLE}"`,
  );
  if (markers.length !== 1 || markers[0]?.suite !== E2E_TEST_SUITE) {
    throw new Error(
      `Refusing to use test database: ownership marker "${TEST_BOOTSTRAP_MARKER_TABLE}" does not contain exactly one ${E2E_TEST_SUITE} record. The database was not created by the E2E suite; refusing to touch it.`,
    );
  }
}

/**
 * Verify E2E ownership without bootstrapping, reseeding or deleting anything.
 * Browser cleanup uses this read-only guard before touching synthetic rows.
 */
export async function assertE2ETestDatabaseOwnership(prisma: PrismaClient): Promise<void> {
  const objects = await listPublicRelations(prisma);
  const state = classifyTestDatabase(objects);
  if (state !== "owned") {
    throw new Error(
      `Refusing to use test database for E2E cleanup: expected the exact E2E-owned object set, found ${state === "empty" ? "an empty database" : "foreign or unowned objects"}. No records were changed.`,
    );
  }
  await assertE2EOwnershipMarker(prisma);
}

/**
 * Browser-test bootstrap is deliberately different from the integration
 * bootstrap: an owned database is inspected and reused without clearing its
 * rows. Only a completely empty dedicated database is migrated and seeded.
 * This keeps unrelated integration records out of the E2E lifecycle.
 */
export async function bootstrapE2ETestDatabase(
  prisma: PrismaClient,
): Promise<"created-empty" | "reused-owned"> {
  const objects = await listPublicRelations(prisma);
  const state = classifyTestDatabase(objects);
  if (state === "foreign") {
    throw new Error(
      `Refusing to bootstrap E2E test database: it contains objects not created by this suite (${objects.join(", ")}). No browser writes or schema changes were attempted.`,
    );
  }
  if (state === "owned") {
    await assertE2EOwnershipMarker(prisma);
    // Additive, idempotent columns only; the canonical upsert restores the
    // editorial JSON for reused canonical rows without deleting anything.
    await applyMigrationSql(prisma, { includeInitial: false });
    await seedCanonicalData(prisma);
    return "reused-owned";
  }

  await applyMigrationSql(prisma, { includeInitial: true });
  await prisma.$executeRawUnsafe(
    `CREATE TABLE "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton" boolean PRIMARY KEY, "bootstrapped_at" timestamptz NOT NULL DEFAULT now(), "suite" text NOT NULL)`,
  );
  await prisma.$executeRawUnsafe(
    `INSERT INTO "${TEST_BOOTSTRAP_MARKER_TABLE}" ("singleton", "suite") VALUES (true, '${E2E_TEST_SUITE}')`,
  );
  await seedCanonicalData(prisma);
  return "created-empty";
}
