import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  ADDITIVE_MIGRATION_ALLOWLIST,
  INITIAL_MIGRATION_FOLDER,
  applyMigrationSql,
  assertAdditiveMigrationSet,
  listCommittedMigrationFolders,
  planAdditiveMigrations,
  sha256Hex,
  splitMigrationStatements,
  type ReviewedMigration,
} from "../integration/test-database";

vi.mock("server-only", () => ({}));

const FOLDER = "20270102120000_m4_5a_editorial_content";
const realSql = (folder: string) =>
  readFileSync(join(process.cwd(), "prisma/migrations", folder, "migration.sql"), "utf8");

// An allowed prefix followed by an additional destructive clause, with the
// allowlist re-pinned to the mutated bytes so only statement grammar can catch it.
const mutatedSql = `${realSql(FOLDER)}\nALTER TABLE "Destination" DROP COLUMN "name";\n`;
const mutatedPinned: ReviewedMigration[] = [{ folder: FOLDER, sha256: sha256Hex(mutatedSql) }];

describe("owned-database migration allowlist", () => {
  it("pins the committed reviewed migration by SHA-256", () => {
    expect(ADDITIVE_MIGRATION_ALLOWLIST).toEqual([
      {
        folder: FOLDER,
        sha256: "cd0d2d679447f6815ea84a05512ba3f70c34a1c22717f4cbaf1b4e130c212c1d",
      },
    ]);
    expect(sha256Hex(realSql(FOLDER))).toBe(ADDITIVE_MIGRATION_ALLOWLIST[0]!.sha256);
  });

  it("accepts the committed migration set and plans exactly five additive statements", () => {
    const plan = planAdditiveMigrations(listCommittedMigrationFolders(), realSql);
    expect(plan).toHaveLength(5);
    for (const statement of plan) {
      expect(statement).toMatch(/^ALTER TABLE "(Destination|Journey)" ADD COLUMN IF NOT EXISTS "[A-Za-z]+" JSONB NOT NULL DEFAULT '\[\]'$/);
    }
    expect(() => assertAdditiveMigrationSet(listCommittedMigrationFolders(), realSql)).not.toThrow();
  });

  it("refuses an unreviewed later migration folder", () => {
    expect(() =>
      assertAdditiveMigrationSet(
        [INITIAL_MIGRATION_FOLDER, FOLDER, "20270301000000_drop_x"],
        realSql,
      ),
    ).toThrow(/unreviewed migrations.*20270301000000_drop_x/);
  });

  it("refuses an allowed prefix followed by a DROP clause when the file is no longer the reviewed copy", () => {
    expect(() =>
      planAdditiveMigrations([INITIAL_MIGRATION_FOLDER, FOLDER], (folder) =>
        folder === FOLDER ? mutatedSql : "",
      ),
    ).toThrow(/differ from the reviewed copy/);
  });

  it("refuses an allowed prefix followed by a DROP clause even when the copy is re-pinned", () => {
    expect(() =>
      planAdditiveMigrations(
        [INITIAL_MIGRATION_FOLDER, FOLDER],
        (folder) => (folder === FOLDER ? mutatedSql : ""),
        mutatedPinned,
      ),
    ).toThrow(/not the reviewed additive shape/);
  });

  it("splits statements so a trailing clause cannot hide inside an allowed statement", () => {
    const statements = splitMigrationStatements(
      `ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "x" JSONB NOT NULL DEFAULT '[]', DROP COLUMN "name";`,
    );
    expect(statements).toHaveLength(1);
    expect(() =>
      planAdditiveMigrations(
        [INITIAL_MIGRATION_FOLDER, FOLDER],
        () => `ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "x" JSONB NOT NULL DEFAULT '[]', DROP COLUMN "name";`,
        [{ folder: FOLDER, sha256: sha256Hex(`ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "x" JSONB NOT NULL DEFAULT '[]', DROP COLUMN "name";`) }],
      ),
    ).toThrow(/not the reviewed additive shape/);
  });

  it("performs no database writes when a replay is rejected", async () => {
    const executeRawUnsafe = vi.fn(async () => 0);
    const prisma = { $executeRawUnsafe: executeRawUnsafe };
    await expect(
      applyMigrationSql(
        prisma,
        { includeInitial: false },
        {
          readSql: (folder) => (folder === FOLDER ? mutatedSql : ""),
          allowlist: mutatedPinned,
        },
      ),
    ).rejects.toThrow(/not the reviewed additive shape/);
    expect(executeRawUnsafe).not.toHaveBeenCalled();

    await expect(
      applyMigrationSql(prisma, { includeInitial: false }, { readSql: (folder) => (folder === FOLDER ? mutatedSql : "") }),
    ).rejects.toThrow(/differ from the reviewed copy/);
    expect(executeRawUnsafe).not.toHaveBeenCalled();
  });

  it("executes exactly the validated plan for the committed migration on an owned replay", async () => {
    const executeRawUnsafe = vi.fn(async () => 0);
    await applyMigrationSql({ $executeRawUnsafe: executeRawUnsafe }, { includeInitial: false });
    expect(executeRawUnsafe).toHaveBeenCalledTimes(5);
  });
});
