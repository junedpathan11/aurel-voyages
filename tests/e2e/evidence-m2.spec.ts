import { expect, test, type Page } from "@playwright/test";
import { settleForEvidence } from "./helpers";

/**
 * M2 visual evidence: desktop (1440x1000) and mobile (390x844) screenshots
 * of the homepage, destination listing, a destination detail page and the
 * featured journey detail page. Written to `evidence/` next to the M1 set.
 */
async function settlePage(page: Page, route: string) {
  await page.goto(route);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(600);
}

test("desktop M2 evidence at 1440 x 1000", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only evidence");

  await settleForEvidence(page);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await page.screenshot({ path: "evidence/desktop-home.png" });

  await settlePage(page, "/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  await page.screenshot({ path: "evidence/desktop-destinations.png" });

  await settlePage(page, "/destinations/amalfi-coast");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amalfi Coast");
  await page.screenshot({ path: "evidence/desktop-destination-amalfi-coast.png" });

  await settlePage(page, "/journeys/amalfi-at-your-own-pace");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amalfi, at your own pace");
  await page.screenshot({ path: "evidence/desktop-journey-amalfi-at-your-own-pace.png" });
});

test("mobile M2 evidence at 390 x 844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile-only evidence");

  await settlePage(page, "/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await page.screenshot({ path: "evidence/mobile-home.png" });

  await settlePage(page, "/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  await page.screenshot({ path: "evidence/mobile-destinations.png" });

  await settlePage(page, "/destinations/amalfi-coast");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amalfi Coast");
  await page.screenshot({ path: "evidence/mobile-destination-amalfi-coast.png" });

  await settlePage(page, "/journeys/amalfi-at-your-own-pace");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Amalfi, at your own pace");
  await page.screenshot({ path: "evidence/mobile-journey-amalfi-at-your-own-pace.png" });
});
