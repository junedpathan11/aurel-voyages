import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  assertE2ETestDatabaseOwnership,
  bootstrapE2ETestDatabase,
  bootstrapTestDatabase,
  CANONICAL_TEST_TABLES,
  E2E_TEST_SUITE,
  INTEGRATION_TEST_SUITE,
  TEST_BOOTSTRAP_MARKER_TABLE,
} from "../integration/test-database";

// The owned-reuse path runs the non-destructive canonical upsert. It is mocked
// here so this unit test can assert the call without a real transaction.
const seedMock = vi.hoisted(() => vi.fn());
vi.mock("@/prisma/seed-data", () => ({ seedCanonicalData: seedMock }));

function foreignClient() {
  const execute = vi.fn();
  const prisma = {
    $queryRawUnsafe: vi.fn().mockResolvedValue([{ relname: "users" }]),
    $executeRawUnsafe: execute,
  } as unknown as PrismaClient;
  return { prisma, execute };
}

describe("E2E database ownership regressions", () => {
  it("refuses a foreign database before any write or DDL", async () => {
    const { prisma, execute } = foreignClient();
    await expect(bootstrapE2ETestDatabase(prisma)).rejects.toThrow(/Refusing to bootstrap E2E/);
    await expect(assertE2ETestDatabaseOwnership(prisma)).rejects.toThrow(/Refusing to use test database/);
    expect(execute).not.toHaveBeenCalled();
  });

  it("reuses an exactly owned E2E database without resetting rows", async () => {
    const objects = [...CANONICAL_TEST_TABLES, TEST_BOOTSTRAP_MARKER_TABLE].map((relname) => ({
      relname,
    }));
    const execute = vi.fn();
    const prisma = {
      $queryRawUnsafe: vi
        .fn()
        .mockResolvedValueOnce(objects)
        .mockResolvedValueOnce([{ suite: E2E_TEST_SUITE }]),
      $executeRawUnsafe: execute,
    } as unknown as PrismaClient;
    seedMock.mockClear();
    seedMock.mockResolvedValueOnce({});
    await expect(bootstrapE2ETestDatabase(prisma)).resolves.toBe("reused-owned");
    // Only additive, idempotent column statements run, and no row is deleted,
    // truncated or dropped. The canonical upsert then restores editorial JSON.
    for (const [sql] of execute.mock.calls as [string][]) {
      const code = sql.replace(/--[^\n]*/g, "");
      expect(code).not.toMatch(/\b(DROP|DELETE|TRUNCATE|UPDATE)\b/i);
      expect(code).toMatch(/ALTER TABLE "(Destination|Journey)" ADD COLUMN IF NOT EXISTS/);
    }
    expect(execute.mock.calls.length).toBeGreaterThan(0);
    expect(seedMock).toHaveBeenCalledTimes(1);
  });

  it("refuses an ownership marker belonging to another suite", async () => {
    const objects = [...CANONICAL_TEST_TABLES, TEST_BOOTSTRAP_MARKER_TABLE].map((relname) => ({
      relname,
    }));
    const execute = vi.fn();
    const prisma = {
      $queryRawUnsafe: vi
        .fn()
        .mockResolvedValueOnce(objects)
        .mockResolvedValueOnce([{ suite: INTEGRATION_TEST_SUITE }]),
      $executeRawUnsafe: execute,
    } as unknown as PrismaClient;
    await expect(bootstrapE2ETestDatabase(prisma)).rejects.toThrow(/not created by the E2E suite/);
    expect(execute).not.toHaveBeenCalled();
  });

  it("refuses an E2E-owned database before integration deletion or reseeding", async () => {
    const objects = [...CANONICAL_TEST_TABLES, TEST_BOOTSTRAP_MARKER_TABLE].map((relname) => ({
      relname,
    }));
    const execute = vi.fn();
    const transaction = vi.fn();
    const deleteMany = vi.fn();
    const upsert = vi.fn();
    const prisma = {
      $queryRawUnsafe: vi
        .fn()
        .mockResolvedValueOnce(objects)
        .mockResolvedValueOnce([{ suite: E2E_TEST_SUITE }]),
      $executeRawUnsafe: execute,
      $transaction: transaction,
      itineraryItem: { deleteMany },
      conciergeInquiry: { deleteMany },
      inquiryRateLimit: { deleteMany },
      journey: { deleteMany, upsert },
      destination: { deleteMany, upsert },
    } as unknown as PrismaClient;

    await expect(bootstrapTestDatabase(prisma)).rejects.toThrow(/aurel-integration/);
    expect(execute).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
    expect(deleteMany).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });
});
