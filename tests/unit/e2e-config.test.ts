import { describe, expect, it } from "vitest";
import { resolveE2EConfig } from "../e2e/config";

const runtime = "postgresql://user@127.0.0.1:55432/aurel_voyages";
const dedicated = "postgresql://user@127.0.0.1:55432/aurel_e2e_test";

describe("E2E database configuration refusal", () => {
  it("requires an explicitly configured dedicated E2E database", () => {
    expect(() => resolveE2EConfig({ DATABASE_URL: runtime })).toThrow(
      /E2E_DATABASE_URL is not set/,
    );
    expect(() => resolveE2EConfig({ DATABASE_URL: runtime, E2E_DATABASE_URL: "" })).toThrow(
      /E2E_DATABASE_URL is not set/,
    );
  });

  it("accepts a distinct test database and validates the isolated run secret", () => {
    const config = resolveE2EConfig({ DATABASE_URL: runtime, E2E_DATABASE_URL: dedicated });
    expect(config.databaseUrl).toBe(dedicated);
    expect(config.baseURL).toBe("http://127.0.0.1:3000");
    expect(config.secret.length).toBeGreaterThanOrEqual(32);
    expect(config.stateFile).toContain(config.runId);
    for (const weakSecret of ["short", "replace-with-a-long-random-server-only-secret"]) {
      expect(() =>
        resolveE2EConfig({
          DATABASE_URL: runtime,
          E2E_DATABASE_URL: dedicated,
          E2E_RATE_LIMIT_SECRET: weakSecret,
        }),
      ).toThrow(/Rate limiting is not configured/);
    }
  });

  it("refuses a runtime database disguised by protocol, credentials, port and query spelling", () => {
    const runtimeNamedTest = "postgresql://user@127.0.0.1/aurel_e2e_test";
    expect(() =>
      resolveE2EConfig({
        DATABASE_URL: runtimeNamedTest,
        E2E_DATABASE_URL:
          "postgres://other:secret@127.0.0.1:5432/aurel_e2e_test?schema=public",
      }),
    ).toThrow(/same database as DATABASE_URL/);
    expect(() =>
      resolveE2EConfig({
        DATABASE_URL: "postgresql://user@localhost/aurel_e2e_test",
        E2E_DATABASE_URL: "postgresql://other@127.0.0.1:5432/aurel_e2e_test",
      }),
    ).toThrow(/same database as DATABASE_URL/);
  });

  it("refuses a non-test runtime target even when the URL is otherwise valid", () => {
    expect(() =>
      resolveE2EConfig({ DATABASE_URL: runtime, E2E_DATABASE_URL: runtime }),
    ).toThrow(/dedicated test database/);
  });

  it("refuses sharing the integration database under normalized identity", () => {
    expect(() =>
      resolveE2EConfig({
        DATABASE_URL: runtime,
        E2E_DATABASE_URL: dedicated,
        TEST_DATABASE_URL: "postgres://other@127.0.0.1:55432/aurel_e2e_test?schema=public",
      }),
    ).toThrow(/differ from TEST_DATABASE_URL/);
  });

  it("refuses integration/E2E equivalence through host and port query overrides", () => {
    expect(() =>
      resolveE2EConfig({
        DATABASE_URL: runtime,
        E2E_DATABASE_URL:
          "postgresql://other@127.0.0.1:55433/aurel_e2e_test?host=127.0.0.1&port=55432",
        TEST_DATABASE_URL: "postgres://user@127.0.0.1:55432/aurel_e2e_test",
      }),
    ).toThrow(/differ from TEST_DATABASE_URL/);
  });
});
