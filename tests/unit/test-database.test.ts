import { describe, expect, it } from "vitest";
import {
  assertDedicatedTestDatabase,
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

  it("ignores credentials and query parameters for identity", () => {
    expect(
      sameDatabase(
        "postgresql://alice:secret@db.example.com/aurel_test?schema=public&sslmode=require",
        "postgresql://bob@db.example.com:5432/aurel_test",
      ),
    ).toBe(true);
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
