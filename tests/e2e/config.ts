import { randomBytes, randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertDedicatedTestDatabase,
  sameDatabase,
} from "../integration/test-database";
import { requireRateLimitSecret } from "../../lib/rate-limit";

export interface E2EConfig {
  databaseUrl: string;
  runId: string;
  secret: string;
  stateFile: string;
  baseURL: string;
}

export type E2EChildEnvironment = Record<string, string> & {
  NODE_ENV: "production" | "development" | "test";
};

/**
 * Resolve the browser-test-only configuration before Playwright can start a
 * server or a browser test can write. The M2 guard supplies normalized URL
 * identity; E2E has its own required variable and must not share the
 * integration database either.
 */
export function resolveE2EConfig(
  env: Record<string, string | undefined> = process.env,
): E2EConfig {
  const databaseUrl = env.E2E_DATABASE_URL?.trim();
  const runtimeDatabaseUrl = env.E2E_RUNTIME_DATABASE_URL ?? env.DATABASE_URL;
  assertDedicatedTestDatabase(databaseUrl, runtimeDatabaseUrl, "E2E_DATABASE_URL");

  const integrationDatabaseUrl =
    env.E2E_INTEGRATION_DATABASE_URL ?? env.TEST_DATABASE_URL;
  if (
    integrationDatabaseUrl &&
    sameDatabase(databaseUrl as string, integrationDatabaseUrl)
  ) {
    throw new Error(
      "E2E_DATABASE_URL must differ from TEST_DATABASE_URL under normalized host/port/database identity. Browser and integration suites must not share records.",
    );
  }

  // Playwright may evaluate the config more than once, and the webServer is a
  // separate process. Reuse an explicitly supplied run identity so the server,
  // tests and teardown all share one state file and one test-only secret.
  const runId = env.E2E_RUN_ID?.trim() || randomUUID();
  const secret = env.E2E_RATE_LIMIT_SECRET?.trim() || randomBytes(32).toString("base64url");
  requireRateLimitSecret({ RATE_LIMIT_SECRET: secret });
  return {
    databaseUrl: databaseUrl as string,
    runId,
    // A fresh high-entropy secret is test-only and is never written to Git or
    // included in test output. It is passed directly to the isolated server.
    secret,
    stateFile: env.E2E_STATE_FILE?.trim() || join(tmpdir(), `aurel-e2e-${runId}.ndjson`),
    baseURL: "http://127.0.0.1:3000",
  };
}

/** Build a complete child environment without dropping PATH or other needed variables. */
export function e2eChildEnvironment(
  config: E2EConfig,
  env: Record<string, string | undefined> = process.env,
): E2EChildEnvironment {
  const child = Object.fromEntries(
    Object.entries(env).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  return {
    ...child,
    NODE_ENV:
      env.NODE_ENV === "development" || env.NODE_ENV === "test"
        ? env.NODE_ENV
        : "production",
    DATABASE_URL: config.databaseUrl,
    E2E_DATABASE_URL: config.databaseUrl,
    E2E_RUN_ID: config.runId,
    E2E_RATE_LIMIT_SECRET: config.secret,
    RATE_LIMIT_SECRET: config.secret,
    E2E_STATE_FILE: config.stateFile,
    E2E_RUNTIME_DATABASE_URL: env.E2E_RUNTIME_DATABASE_URL ?? env.DATABASE_URL ?? "",
    RATE_LIMIT_IDENTITY_MODE: "local",
    RATE_LIMIT_ALLOW_LOCAL_IDENTITY: "1",
    NEXT_PUBLIC_SITE_URL: "http://127.0.0.1:3000",
  };
}
