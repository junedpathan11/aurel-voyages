import "dotenv/config";
import { defineConfig } from "@playwright/test";
import { e2eChildEnvironment, resolveE2EConfig } from "./tests/e2e/config";

// Resolve and validate the dedicated database before Playwright can launch a
// browser or reuse a server. The child receives DATABASE_URL overwritten to
// this isolated target; the original runtime URL is retained only for the
// normalized refusal check.
const e2eConfig = resolveE2EConfig();
process.env.E2E_RUN_ID = e2eConfig.runId;
process.env.E2E_RATE_LIMIT_SECRET = e2eConfig.secret;
process.env.E2E_STATE_FILE = e2eConfig.stateFile;
process.env.E2E_RUNTIME_DATABASE_URL = process.env.DATABASE_URL ?? "";
const webServerEnv = e2eChildEnvironment(e2eConfig);

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const libPath = process.env.PLAYWRIGHT_CHROMIUM_LIB_PATH;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  globalTeardown: "./tests/e2e/global-teardown.ts",
  use: {
    baseURL: e2eConfig.baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      ...(executablePath ? { executablePath } : {}),
      ...(libPath ? { env: { ...process.env, LD_LIBRARY_PATH: libPath } } : {}),
    },
  },
  projects: [
    {
      name: "chromium-desktop",
      use: { viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 },
    },
    {
      name: "chromium-mobile",
      use: {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
  webServer: {
    // The wrapper proves dedicated ownership before Next.js starts. A fixed
    // loopback listener and reuseExistingServer=false prevent an unverified
    // production/dev server from being mistaken for this test run.
    command: "node --import tsx tests/e2e/server.ts",
    url: e2eConfig.baseURL,
    env: webServerEnv,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5000 },
    timeout: 120_000,
  },
});
