import { describe, expect, it, vi } from "vitest";
import type { PrismaClient } from "@/generated/prisma/client";
import {
  assertE2ETestDatabaseOwnership,
  bootstrapE2ETestDatabase,
  CANONICAL_TEST_TABLES,
  E2E_TEST_SUITE,
  TEST_BOOTSTRAP_MARKER_TABLE,
} from "../integration/test-database";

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
    await expect(bootstrapE2ETestDatabase(prisma)).resolves.toBe("reused-owned");
    expect(execute).not.toHaveBeenCalled();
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
        .mockResolvedValueOnce([{ suite: "aurel-integration" }]),
      $executeRawUnsafe: execute,
    } as unknown as PrismaClient;
    await expect(bootstrapE2ETestDatabase(prisma)).rejects.toThrow(/not created by the E2E suite/);
    expect(execute).not.toHaveBeenCalled();
  });
});
