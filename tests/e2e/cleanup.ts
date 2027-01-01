import { cleanupE2E } from "./database";

cleanupE2E().catch((error: unknown) => {
  console.error(
    `E2E cleanup failed: ${error instanceof Error ? error.message : "unknown error"}`,
  );
  process.exitCode = 1;
});
