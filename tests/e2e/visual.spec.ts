import { expect, test } from "@playwright/test";
import {
  expectDrawerViewport,
  expectHeroViewport,
  expectViewportBounds,
  mobileMenuPanel,
  mobileMenuSummary,
  resetScroll,
  settleForEvidence,
} from "./helpers";

test("desktop visual evidence at 1440 x 1000", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only evidence");
  await settleForEvidence(page);
  await expectHeroViewport(page);

  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Aurel Voyages — home" })).toBeVisible();
  await expect
    .poll(() =>
      page.locator("[data-hero-image]").evaluate(
        (image) => (image as HTMLImageElement).currentSrc,
      ),
    )
    .toMatch(/amalfi-hero-wide\.jpg/);

  await page.screenshot({ path: "evidence/desktop-hero.png" });
  await page.locator("#destinations").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "evidence/desktop-collection.png" });
  await resetScroll(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/desktop-full.png", fullPage: true });
  await expectViewportBounds(page);
});

test("mobile visual evidence at 390 x 844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile-only evidence");
  await settleForEvidence(page);
  await expectHeroViewport(page);

  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await expect
    .poll(() =>
      page.locator("[data-hero-image]").evaluate(
        (image) => (image as HTMLImageElement).currentSrc,
      ),
    )
    .toMatch(/amalfi-hero-portrait\.jpg/);
  await page.screenshot({ path: "evidence/mobile-hero.png" });
  await page.screenshot({ path: "evidence/mobile-full.png", fullPage: true });

  await page.locator("#destinations").scrollIntoViewIfNeeded();
  await page.waitForTimeout(700);
  await page.screenshot({ path: "evidence/mobile-collection.png" });

  await resetScroll(page);
  await page.locator(mobileMenuSummary).click();
  await expect(page.locator(mobileMenuPanel)).toBeVisible();
  await expectDrawerViewport(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/mobile-menu.png" });
  await page.keyboard.press("Escape");
  await expect(page.locator(mobileMenuPanel)).toBeHidden();
  await expectViewportBounds(page);
});
