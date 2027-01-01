import { defineConfig } from "@playwright/test";

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const libPath = process.env.PLAYWRIGHT_CHROMIUM_LIB_PATH;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 45_000,
  expect: { timeout: 8_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3000",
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
    // Local production-server simulation only. Public production defaults to
    // Vercel trusted identity and never reads the test header below.
    command:
      "RATE_LIMIT_IDENTITY_MODE=local RATE_LIMIT_ALLOW_LOCAL_IDENTITY=1 RATE_LIMIT_SECRET=playwright-only-rate-limit-secret-32chars npm run start",
    url: "http://127.0.0.1:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
