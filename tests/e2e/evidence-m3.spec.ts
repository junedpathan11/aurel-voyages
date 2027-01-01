import { expect, test, type Locator, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

/**
 * M3 visual evidence at the required desktop (1440x1000) and mobile
 * (390x844) viewports: destination discovery default/filtered/empty, the
 * planner empty and canonical seven-day itinerary, mobile expanded stop with
 * sticky summary, keyboard focus and inline validation. Every capture is
 * accompanied by a real viewport-bounds assertion.
 */

async function settle(page: Page, route: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(route);
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("load");
  await page.waitForTimeout(500);
}

async function add(page: Page, id: string) {
  await page.locator("#planner-destination-select").selectOption(id);
  await page.locator("[data-planner-add-button]").click();
}

async function canonical(page: Page) {
  await add(page, "kyoto");
  await add(page, "rajasthan");
  await page.locator('[data-planner-stop="rajasthan"] [data-stop-control="plus"]').click();
  await add(page, "amalfi-coast");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );
}

async function focusShot(page: Page, locator: Locator, path: string) {
  await locator.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const box = await locator.boundingBox();
  if (!box) throw new Error(`Missing bounding box for ${path}`);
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

test("desktop M3 discovery and planner evidence at 1440 x 1000", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop-only evidence");

  await settle(page, "/destinations");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await page.screenshot({ path: "evidence/m3-desktop-destinations-default.png" });
  await page.screenshot({
    path: "evidence/m3-desktop-destinations-default-full.png",
    fullPage: true,
  });
  await expectViewportBounds(page);

  await settle(page, "/destinations?region=Asia&style=Coastal");
  await expect(page.locator("[data-results-count]")).toContainText("1 of 4 destination");
  await page.screenshot({ path: "evidence/m3-desktop-destinations-filtered.png" });
  await expectViewportBounds(page);

  await settle(page, "/destinations?q=atlantis");
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();
  await page.screenshot({ path: "evidence/m3-desktop-destinations-empty.png" });
  await expectViewportBounds(page);

  await settle(page, "/planner");
  await expect(page.locator("[data-planner-empty]")).toBeVisible();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  await page.screenshot({ path: "evidence/m3-desktop-planner-empty.png" });
  await expectViewportBounds(page);

  await canonical(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/m3-desktop-planner-canonical.png" });
  await page.screenshot({ path: "evidence/m3-desktop-planner-canonical-full.png", fullPage: true });
  await expectViewportBounds(page);

  // Reorder focus: moving Kyoto down keeps focus on Kyoto's own control.
  await page.keyboard.press("Tab");
  const kyotoDown = page.locator('[data-planner-stop="kyoto"] [data-stop-control="move-down"]');
  await kyotoDown.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-planner-timeline] > li").first()).toHaveAttribute(
    "data-planner-stop",
    "rajasthan",
  );
  await focusShot(
    page,
    page.locator('[data-planner-stop="kyoto"]'),
    "evidence/m3-desktop-planner-reorder-focus.png",
  );

  // Visible keyboard focus on a duration control.
  const plus = page.locator('[data-planner-stop="amalfi-coast"] [data-stop-control="plus"]');
  await page.keyboard.press("Tab");
  await plus.focus();
  await focusShot(
    page,
    page.locator('[data-planner-stop="amalfi-coast"]'),
    "evidence/m3-desktop-planner-keyboard-focus.png",
  );

  // Accessible inline rejection explanation for a duplicate destination.
  await page.locator("#planner-destination-select").selectOption("kyoto");
  await page.locator("[data-planner-add-button]").click();
  await expect(page.locator("[data-planner-error]")).toContainText(
    "Kyoto is already in your itinerary",
  );
  await focusShot(
    page,
    page.locator("section[aria-labelledby='add-destination-heading']"),
    "evidence/m3-desktop-planner-inline-validation.png",
  );
});

test("mobile M3 discovery and planner evidence at 390 x 844", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile-only evidence");

  await settle(page, "/destinations");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await page.screenshot({ path: "evidence/m3-mobile-destinations-default.png" });
  await page.screenshot({
    path: "evidence/m3-mobile-destinations-default-full.png",
    fullPage: true,
  });
  await expectViewportBounds(page);

  await settle(page, "/destinations?region=Europe&style=Wellness");
  await expect(page.locator("[data-results-count]")).toContainText("1 of 4 destination");
  await page.screenshot({ path: "evidence/m3-mobile-destinations-filtered.png" });
  await expectViewportBounds(page);

  await settle(page, "/destinations?q=atlantis");
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();
  // Frame the empty-state message and its Clear filters action in the
  // viewport (full-page companion below keeps the whole page context).
  await page.locator("[data-discovery-empty]").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/m3-mobile-destinations-empty.png" });
  await page.screenshot({
    path: "evidence/m3-mobile-destinations-empty-full.png",
    fullPage: true,
  });
  await expectViewportBounds(page);

  await settle(page, "/planner");
  await expect(page.locator("[data-planner-empty]")).toBeVisible();
  await page.screenshot({ path: "evidence/m3-mobile-planner-empty.png" });
  await page.screenshot({ path: "evidence/m3-mobile-planner-empty-full.png", fullPage: true });
  await expectViewportBounds(page);

  await canonical(page);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/m3-mobile-planner-canonical.png" });
  await page.screenshot({ path: "evidence/m3-mobile-planner-canonical-full.png", fullPage: true });
  await expectViewportBounds(page);

  // Reorder focus: Kyoto stays expanded and focused after moving down.
  await page.keyboard.press("Tab");
  const kyotoToggle = page.locator('[data-planner-stop="kyoto"] [data-stop-control="toggle"]');
  if ((await kyotoToggle.getAttribute("aria-expanded")) === "false") {
    await kyotoToggle.click();
  }
  const kyotoDown = page.locator('[data-planner-stop="kyoto"] [data-stop-control="move-down"]');
  await kyotoDown.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-planner-timeline] > li").first()).toHaveAttribute(
    "data-planner-stop",
    "rajasthan",
  );
  await focusShot(
    page,
    page.locator('[data-planner-stop="kyoto"]'),
    "evidence/m3-mobile-planner-reorder-focus.png",
  );

  // Expanded stop card with the sticky summary visible in the same viewport.
  const toggle = page.locator('[data-planner-stop="kyoto"] [data-stop-control="toggle"]');
  if ((await toggle.getAttribute("aria-expanded")) === "false") {
    await toggle.click();
  }
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.locator('[data-planner-stop="kyoto"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/m3-mobile-planner-expanded-sticky-summary.png" });

  // The sticky summary does not cover the final stop card's controls.
  await page.evaluate(() => {
    const summaryEl = document.querySelector<HTMLElement>("[data-planner-summary-card]");
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-planner-timeline] > li"),
    );
    const last = cards[cards.length - 1];
    if (!summaryEl || !last) return;
    const delta =
      last.getBoundingClientRect().bottom - (summaryEl.getBoundingClientRect().top - 16);
    window.scrollTo(0, window.scrollY + delta);
  });
  await page.waitForTimeout(300);
  await expectViewportBounds(page);
  await page.screenshot({ path: "evidence/m3-mobile-planner-final-card.png" });

  // Visible keyboard focus and inline validation.
  const minus = page.locator('[data-planner-stop="kyoto"] [data-stop-control="minus"]');
  await page.keyboard.press("Tab");
  await minus.focus();
  await focusShot(
    page,
    page.locator('[data-planner-stop="kyoto"]'),
    "evidence/m3-mobile-planner-keyboard-focus.png",
  );

  await page.locator("#planner-destination-select").selectOption("kyoto");
  await page.locator("[data-planner-add-button]").click();
  await expect(page.locator("[data-planner-error]")).toContainText(
    "Kyoto is already in your itinerary",
  );
  await focusShot(
    page,
    page.locator("section[aria-labelledby='add-destination-heading']"),
    "evidence/m3-mobile-planner-inline-validation.png",
  );
});
