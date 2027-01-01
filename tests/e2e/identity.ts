import { appendFileSync } from "node:fs";
import type { TestInfo } from "@playwright/test";
import { normalizeLocalClientIdentifier } from "../../lib/rate-limit";

interface IdentityRecord {
  type: "identity";
  identity: string;
}

interface SyntheticEmailRecord {
  type: "synthetic-email";
  identity: string;
  email: string;
}

/** Register an exact synthetic inquiry address for run-scoped cleanup. */
export function registerE2EEmail(identity: string, email: string): void {
  const stateFile = process.env.E2E_STATE_FILE;
  if (!stateFile) {
    throw new Error("E2E_STATE_FILE is not configured; refusing an untracked inquiry address.");
  }
  const normalizedIdentity = normalizeLocalClientIdentifier(identity);
  const normalizedEmail = email.trim();
  if (!normalizedEmail.toLowerCase().endsWith("@e2e.invalid")) {
    throw new Error("E2E inquiry addresses must use the reserved @e2e.invalid domain.");
  }
  const record: SyntheticEmailRecord = {
    type: "synthetic-email",
    identity: normalizedIdentity,
    email: normalizedEmail,
  };
  appendFileSync(stateFile, `${JSON.stringify(record)}\n`);
}

/** Register without importing Prisma into Playwright's browser-test loader. */
export function registerE2EIdentity(identity: string): void {
  const stateFile = process.env.E2E_STATE_FILE;
  if (!stateFile) {
    throw new Error("E2E_STATE_FILE is not configured; refusing an untracked browser identity.");
  }
  const record: IdentityRecord = {
    type: "identity",
    identity: normalizeLocalClientIdentifier(identity),
  };
  appendFileSync(stateFile, `${JSON.stringify(record)}\n`);
}

/** Stable within a run, unique across projects/tests, and registered for cleanup. */
export function identityForTest(testInfo: TestInfo, prefix: string): string {
  const raw = `e2e-${prefix}-${testInfo.project.name}-${testInfo.testId}`;
  const identity = raw.replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 128);
  registerE2EIdentity(identity);
  return identity;
}
