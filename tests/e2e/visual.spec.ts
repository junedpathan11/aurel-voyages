import { expect, test } from "@playwright/test";

async function settle(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  // Allow CSS entrance choreography to complete before capturing evidence.
  await page.waitForTimeout(1300);
  // Trigger one-time scroll reveals across the full page before returning to the hero.
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}

test("desktop visual evidence at 1440 x 1000", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only evidence");
  await settle(page);

  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Aurel Voyages — home" })).toBeVisible();
  await expect
    .poll(() =>
      page.locator("section img").first().evaluate(
        (image) => (image as HTMLImageElement).currentSrc,
      ),
    )
    .toMatch(/amalfi-hero-wide\.jpg/);

  await page.screenshot({ path: "evidence/desktop-hero.png" });
  await page.locator("#destinations").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "evidence/desktop-collection.png" });
  await page.screenshot({ path: "evidence/desktop-full.png", fullPage: true });

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("mobile visual evidence at 390 x 844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile-only evidence");
  await settle(page);

  await expect(page.getByRole("heading", { level: 1 })).toContainText("The art of going further.");
  await page.screenshot({ path: "evidence/mobile-hero.png" });

  await page.locator("#destinations").scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: "evidence/mobile-collection.png" });

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("button", { name: "Close menu" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/mobile-menu.png" });
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
