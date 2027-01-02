import { spawnSync } from "node:child_process";
import { join } from "node:path";

/** Playwright's loader cannot parse the generated Prisma ESM client. Run the
 * lifecycle cleanup in the same tsx runtime used by the build/server scripts. */
export default async function globalTeardown(): Promise<void> {
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", join(process.cwd(), "tests/e2e/cleanup.ts")],
    { env: process.env, stdio: "inherit" },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error("E2E cleanup failed.");
}
