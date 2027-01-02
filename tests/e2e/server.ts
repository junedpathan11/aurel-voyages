import { spawn } from "node:child_process";
import { join } from "node:path";
import { e2eChildEnvironment } from "./config";
import { prepareE2EForServer } from "./database";

/** Start only the verified, isolated production server on loopback. */
async function main(): Promise<void> {
  const config = await prepareE2EForServer();
  const nextBinary = join(process.cwd(), "node_modules/next/dist/bin/next");
  const child = spawn(process.execPath, [nextBinary, "start", "-H", "127.0.0.1", "-p", "3000"], {
    env: e2eChildEnvironment(config),
    stdio: "inherit",
  });

  const stop = () => {
    if (!child.killed) child.kill("SIGTERM");
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  child.once("error", (error) => {
    console.error(`E2E server could not start: ${error.message}`);
    process.exitCode = 1;
  });
  child.once("exit", (code, signal) => {
    process.exitCode = code ?? (signal ? 1 : 0);
  });
}

main().catch((error: unknown) => {
  // Do not print connection strings or environment secrets on refusal.
  console.error(
    `E2E server refused to start: ${error instanceof Error ? error.message : "unknown error"}`,
  );
  process.exitCode = 1;
});
