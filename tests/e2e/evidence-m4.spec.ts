import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";
import { identityForTest, registerE2EEmail } from "./identity";

let clientId = "";

async function settle(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/concierge");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("load");
  await page.waitForTimeout(300);
  await expect(page.locator("[data-concierge-form]")).toBeVisible();
  await expect(page.locator("[data-concierge-submit]")).toBeEnabled();
}

async function fillValid(page: Page) {
  const email = `demo-${Date.now()}-${Math.random().toString(36).slice(2)}@e2e.invalid`;
  registerE2EEmail(clientId, email);
  await page.locator("#concierge-name").fill("Demo Traveler");
  await page.locator("#concierge-email").fill(email);
  await page.locator("#concierge-interest").fill("Kyoto, in stillness");
  await page.locator("#concierge-message").fill(
    "This is a portfolio demonstration inquiry for review only.",
  );
}

async function captureStates(page: Page, prefix: string) {
  await settle(page);
  await page.screenshot({ path: `evidence/${prefix}-concierge.png` });
  await page.screenshot({
    path: `evidence/${prefix}-concierge-full.png`,
    fullPage: true,
  });
  await expectViewportBounds(page);

  await page.locator("[data-concierge-submit]").click();
  await expect(page.locator("#concierge-name-error")).toBeVisible();
  await expect(page.locator("#concierge-email-error")).toBeVisible();
  await expect(page.locator("#concierge-message-error")).toBeVisible();
  await page.locator("#concierge-name").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `evidence/${prefix}-concierge-validation.png` });
  await expectViewportBounds(page);

  await fillValid(page);
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/api/inquiries") && response.request().method() === "POST",
  );
  await page.locator("[data-concierge-submit]").click();
  expect((await responsePromise).status()).toBe(201);
  await expect(page.locator("[data-concierge-success]")).toContainText(
    "Demo inquiry saved for review.",
  );
  await page.locator("[data-concierge-success]").scrollIntoViewIfNeeded();
  await page.waitForTimeout(200);
  await page.screenshot({ path: `evidence/${prefix}-concierge-success.png` });
  await expectViewportBounds(page);
}

test("desktop M4 concierge evidence at 1440 x 1000", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only evidence");
  clientId = identityForTest(testInfo, "evidence-desktop");
  await page.setExtraHTTPHeaders({
    "x-aurel-test-client-id": clientId,
  });
  await captureStates(page, "m4-desktop");
});

test("mobile M4 concierge evidence at 390 x 844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile-only evidence");
  clientId = identityForTest(testInfo, "evidence-mobile");
  await page.setExtraHTTPHeaders({
    "x-aurel-test-client-id": clientId,
  });
  await captureStates(page, "m4-mobile");
});
