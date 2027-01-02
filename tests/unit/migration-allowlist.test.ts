import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADDITIVE_MIGRATION_ALLOWLIST,
  INITIAL_MIGRATION_FOLDER,
  assertAdditiveMigrationSet,
  listCommittedMigrationFolders,
} from "../integration/test-database";

const realSql = (folder: string) =>
  readFileSync(join(process.cwd(), "prisma/migrations", folder, "migration.sql"), "utf8");

describe("owned-database migration allowlist", () => {
  it("accepts the committed migration set", () => {
    expect(() =>
      assertAdditiveMigrationSet(listCommittedMigrationFolders(), realSql),
    ).not.toThrow();
    expect(ADDITIVE_MIGRATION_ALLOWLIST).toEqual(["20270102120000_m4_5a_editorial_content"]);
  });

  it("refuses an unreviewed later migration before any statement runs", () => {
    expect(() =>
      assertAdditiveMigrationSet(
        [INITIAL_MIGRATION_FOLDER, "20270102120000_m4_5a_editorial_content", "20270301000000_drop_x"],
        () => "",
      ),
    ).toThrow(/unreviewed migrations.*20270301000000_drop_x/);
  });

  it("refuses an allowlisted migration that contains a non-additive statement", () => {
    expect(() =>
      assertAdditiveMigrationSet(
        [INITIAL_MIGRATION_FOLDER, "20270102120000_m4_5a_editorial_content"],
        (folder) =>
          folder === INITIAL_MIGRATION_FOLDER
            ? ""
            : 'ALTER TABLE "Destination" DROP COLUMN "name";',
      ),
    ).toThrow(/non-additive/);
  });
});
