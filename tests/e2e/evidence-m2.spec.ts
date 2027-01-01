import { expect, test, type Locator, type Page } from "@playwright/test";
import { mobileMenuPanel, mobileMenuSummary, settleForEvidence } from "./helpers";

/**
 * M2 visual evidence: desktop (1440x1000) and mobile (390x844) screenshots
 * of the homepage, destination listing, a destination detail page and the
 * featured journey detail page — above the fold, full-page (journey cards,
 * gallery and itinerary timeline included), and with visible keyboard
 * focus on a journey card and the gallery controls. Written to `evidence/`
 * next to the M1 set.
 */
async function settlePage(page: Page, route: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("load");
  await page.waitForTimeout(600);
}

/** Scroll through the page so lazy images and reveals settle, then return to top. */
async function settleFullPage(page: Page, route: string) {
  await settlePage(page, route);
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 450) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

/** Tab until an element inside `selector` holds focus; returns its aria-label. */
async function tabUntilFocused(page: Page, selector: string, labelPrefix: string) {
  for (let tab = 0; tab < 80; tab += 1) {
    await page.keyboard.press("Tab");
    const label = await page.evaluate((sel) => {
      const el = document.activeElement as HTMLElement | null;
      return el?.closest(sel) ? (el.getAttribute("aria-label") ?? "") : null;
    }, selector);
    if (label?.startsWith(labelPrefix)) return label;
  }
  throw new Error(`Never reached ${labelPrefix} inside ${selector} by Tab`);
}

/** Screenshot a locator with padding, so an external focus ring is not clipped. */
async function screenshotWithFocusMargin(page: Page, locator: Locator, path: string) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const box = await locator.boundingBox();
  if (!box) throw new Error("Missing bounding box for evidence screenshot");
  const margin = 24;
  await page.screenshot({
    path,
    clip: {
      x: Math.max(0, box.x - margin),
      y: Math.max(0, box.y - margin),
      width: box.width + margin * 2,
      height: box.height + margin * 2,
    },
  });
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

  // Full-page detail evidence: journey cards, gallery and itinerary timeline.
  await settleFullPage(page, "/destinations/amalfi-coast");
  await page.screenshot({
    path: "evidence/desktop-destination-amalfi-coast-full.png",
    fullPage: true,
  });

  await settleFullPage(page, "/journeys/amalfi-at-your-own-pace");
  await page.screenshot({
    path: "evidence/desktop-journey-amalfi-at-your-own-pace-full.png",
    fullPage: true,
  });

  // Visible keyboard focus on the first journey card.
  await settlePage(page, "/destinations/amalfi-coast");
  await tabUntilFocused(page, "[data-journey-card]", "View journey:");
  await screenshotWithFocusMargin(
    page,
    page.locator("[data-journey-card]").first(),
    "evidence/desktop-journey-card-focus.png",
  );

  // Visible keyboard focus on the gallery Next control.
  await settlePage(page, "/journeys/amalfi-at-your-own-pace");
  await tabUntilFocused(page, "[data-journey-gallery]", "Next image");
  await screenshotWithFocusMargin(
    page,
    page.locator("[data-journey-gallery]"),
    "evidence/desktop-journey-gallery-focus.png",
  );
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

  // Full-page detail evidence: journey cards, gallery and itinerary timeline.
  await settleFullPage(page, "/destinations/amalfi-coast");
  await page.screenshot({
    path: "evidence/mobile-destination-amalfi-coast-full.png",
    fullPage: true,
  });

  await settleFullPage(page, "/journeys/amalfi-at-your-own-pace");
  await page.screenshot({
    path: "evidence/mobile-journey-amalfi-at-your-own-pace-full.png",
    fullPage: true,
  });

  // Visible keyboard focus on the first journey card.
  await settlePage(page, "/destinations/amalfi-coast");
  await tabUntilFocused(page, "[data-journey-card]", "View journey:");
  await screenshotWithFocusMargin(
    page,
    page.locator("[data-journey-card]").first(),
    "evidence/mobile-journey-card-focus.png",
  );

  // Visible keyboard focus on the gallery Next control.
  await settlePage(page, "/journeys/amalfi-at-your-own-pace");
  await tabUntilFocused(page, "[data-journey-gallery]", "Next image");
  await screenshotWithFocusMargin(
    page,
    page.locator("[data-journey-gallery]"),
    "evidence/mobile-journey-gallery-focus.png",
  );

  // Non-modal mobile disclosure open on a detail page (inverse header).
  await settlePage(page, "/destinations/kyoto");
  await page.locator(mobileMenuSummary).click();
  await expect(page.locator(mobileMenuPanel)).toBeVisible();
  await page.screenshot({ path: "evidence/mobile-detail-menu-open.png" });
});
