import { describe, expect, it } from "vitest";
import {
  assertDedicatedTestDatabase,
  assertIntegrationTestDatabase,
  CANONICAL_TEST_TABLES,
  classifyTestDatabase,
  parseDatabaseIdentity,
  sameDatabase,
  TEST_BOOTSTRAP_MARKER_TABLE,
} from "../integration/test-database";

/**
 * Pure guard logic for the integration suite's dedicated-database rule
 * (M2-02 round 2): equivalent connection URLs must be recognized as the
 * same database, including default-port and protocol variations.
 */
describe("database identity normalization", () => {
  it("applies the default PostgreSQL port 5432", () => {
    expect(parseDatabaseIdentity("postgresql://user@db.example.com/aurel_test")).toEqual({
      host: "db.example.com",
      port: 5432,
      database: "aurel_test",
    });
    expect(
      sameDatabase(
        "postgresql://user@db.example.com/aurel_test",
        "postgresql://user@db.example.com:5432/aurel_test",
      ),
    ).toBe(true);
  });

  it("treats postgres: and postgresql: as the same database", () => {
    expect(
      sameDatabase(
        "postgres://user@db.example.com:5432/aurel_test",
        "postgresql://user@db.example.com/aurel_test",
      ),
    ).toBe(true);
  });

  it("ignores credentials and Prisma's inert schema option for identity", () => {
    expect(
      sameDatabase(
        "postgresql://alice:secret@db.example.com/aurel_test?schema=public",
        "postgresql://bob@db.example.com:5432/aurel_test",
      ),
    ).toBe(true);
  });

  it("uses driver-compatible host and port query overrides for identity", () => {
    const authority = "postgresql://user@127.0.0.1:5432/portfolio_test";
    const queryPort = "postgresql://user@127.0.0.1:5433/portfolio_test?port=5432";
    const queryHost = "postgresql://user@db.example.com:5432/portfolio_test?host=127.0.0.1";
    expect(sameDatabase(authority, queryPort)).toBe(true);
    expect(sameDatabase(authority, queryHost)).toBe(true);
    expect(parseDatabaseIdentity(queryPort)).toEqual({
      host: "loopback",
      port: 5432,
      database: "portfolio_test",
    });
  });

  it("rejects duplicate and unsafe target/session/TLS overrides", () => {
    const invalidOverrides = [
      "host=one.example.com&host=two.example.com",
      "port=5432&port=5433",
      "host=",
      "port=",
      "host=one.example.com,two.example.com",
      "port=5432abc",
      "port=5432.0",
      "port=%205432",
      "port=-1",
      "port=0",
      "port=65536",
      "options=-c%20search_path%3Dpublic",
      "application_name=probe",
      "user=other",
      "password=other-secret",
      "sslmode=require",
    ];
    for (const override of invalidOverrides) {
      expect(() =>
        parseDatabaseIdentity(`postgresql://user@db.example.com/aurel_test?${override}`),
      ).toThrow(/duplicate, ambiguous, or unsafe/);
    }
  });

  it("returns fixed sanitized errors for malformed credential-bearing URLs", () => {
    const raw = "postgresql://alice:super-secret%ZZ@db.example.com/aurel_test";
    let thrown: unknown;
    try {
      parseDatabaseIdentity(raw);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(Error);
    const message = (thrown as Error).message;
    expect(message).toBe(
      "Invalid database connection URL; expected a valid PostgreSQL URL with a database name.",
    );
    expect(message).not.toContain(raw);
    expect(message).not.toContain("super-secret");
    expect(message).not.toContain("alice");
  });

  it("compares hosts case-insensitively and decodes the database name", () => {
    expect(
      sameDatabase(
        "postgresql://user@DB.Example.COM/aurel%5Ftest",
        "postgresql://user@db.example.com/aurel_test",
      ),
    ).toBe(true);
  });

  it("distinguishes different databases, hosts and non-default ports", () => {
    const travel = "postgresql://user@db.example.com/aurel_test";
    expect(sameDatabase(travel, "postgresql://user@db.example.com/aurel_verify")).toBe(false);
    expect(sameDatabase(travel, "postgresql://user@other.example.com/aurel_test")).toBe(false);
    expect(sameDatabase(travel, "postgresql://user@db.example.com:5433/aurel_test")).toBe(false);
  });

  it("rejects non-PostgreSQL protocols and database-less URLs", () => {
    expect(() => parseDatabaseIdentity("mysql://user@db.example.com/aurel_test")).toThrow(
      /Unsupported database URL protocol/,
    );
    expect(() => parseDatabaseIdentity("postgresql://user@db.example.com/")).toThrow(
      /no database name/,
    );
    expect(() => parseDatabaseIdentity("not a url")).toThrow(/Invalid database connection URL/);
  });
});

describe("assertDedicatedTestDatabase", () => {
  const runtime = "postgresql://user@127.0.0.1/aurel_verify";

  it("accepts a distinct *test* database", () => {
    expect(() =>
      assertDedicatedTestDatabase("postgresql://user@127.0.0.1:5433/aurel_test", runtime),
    ).not.toThrow();
  });

  it("refuses the runtime database even under equivalent URL spelling", () => {
    // Runtime itself points at a *test*-named database; the test URL is
    // the same database disguised by explicit default port and the
    // alternate protocol — must still be recognized and refused.
    expect(() =>
      assertDedicatedTestDatabase(
        "postgres://user@127.0.0.1:5432/aurel_test",
        "postgresql://user@127.0.0.1/aurel_test",
      ),
    ).toThrow(/same database as DATABASE_URL/);
    // A runtime database without "test" in its name is refused by the
    // name guard before identity comparison is even needed.
    expect(() =>
      assertDedicatedTestDatabase("postgres://user@127.0.0.1:5432/aurel_verify", runtime),
    ).toThrow(/dedicated test database/);
  });

  it("refuses databases whose name does not contain 'test'", () => {
    expect(() =>
      assertDedicatedTestDatabase("postgresql://user@127.0.0.1/aurel_scratch", runtime),
    ).toThrow(/dedicated test database/);
  });

  it("requires TEST_DATABASE_URL to be set at all", () => {
    expect(() => assertDedicatedTestDatabase(undefined, runtime)).toThrow(
      /TEST_DATABASE_URL is not set/,
    );
  });

  it("allows a *test* database when no runtime URL is configured", () => {
    expect(() =>
      assertDedicatedTestDatabase("postgresql://user@127.0.0.1/aurel_test", undefined),
    ).not.toThrow();
  });

  it("rejects integration and E2E targets equivalent through query overrides", () => {
    expect(() =>
      assertIntegrationTestDatabase(
        "postgresql://user@127.0.0.1:55432/aurel_test",
        "postgresql://user@127.0.0.1:55432/aurel_voyages",
        "postgresql://other@127.0.0.1:55433/aurel_test?port=55432",
      ),
    ).toThrow(/differ from TEST_DATABASE_URL/);
  });
});

describe("classifyTestDatabase", () => {
  const owned = [...CANONICAL_TEST_TABLES, TEST_BOOTSTRAP_MARKER_TABLE];

  it("classifies an empty database as empty", () => {
    expect(classifyTestDatabase([])).toBe("empty");
  });

  it("classifies exactly the suite-owned object set as owned (any order)", () => {
    expect(classifyTestDatabase([...owned].reverse())).toBe("owned");
  });

  it("classifies canonical tables without the ownership marker as foreign", () => {
    expect(classifyTestDatabase([...CANONICAL_TEST_TABLES])).toBe("foreign");
  });

  it("classifies an owned set plus any extra object as foreign", () => {
    expect(classifyTestDatabase([...owned, "_sentinel_probe"])).toBe("foreign");
    expect(classifyTestDatabase([...owned, "users"])).toBe("foreign");
  });

  it("classifies a lone pre-existing table as foreign", () => {
    expect(classifyTestDatabase(["some_existing_table"])).toBe("foreign");
  });
});
