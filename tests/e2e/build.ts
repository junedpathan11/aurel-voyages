import { spawnSync } from "node:child_process";
import { e2eChildEnvironment } from "./config";
import { prepareE2EForBuild } from "./database";

/** Build against the same dedicated database that Playwright will use. */
async function main(): Promise<void> {
  const config = await prepareE2EForBuild();
  const result = spawnSync("npm", ["run", "build"], {
    env: e2eChildEnvironment(config),
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

main().catch((error: unknown) => {
  console.error(
    `E2E production build refused: ${error instanceof Error ? error.message : "unknown error"}`,
  );
  process.exitCode = 1;
});
