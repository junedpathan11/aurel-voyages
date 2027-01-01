import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

async function openDestinations(page: Page) {
  await page.goto("/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
}

function visibleCards(page: Page) {
  return page.locator("[data-destination-card]");
}

test("search by destination name is case-insensitive and updates the URL", async ({ page }) => {
  await openDestinations(page);
  const search = page.getByRole("searchbox");
  await search.fill("KYOTO");
  await page.waitForURL(/[?&]q=kyoto$/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator("[data-results-count]")).toContainText("1 of 4 destination");

  await search.fill("amalfi coast");
  await page.waitForURL(/[?&]q=amalfi\+coast|amalfi%20coast/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
});

test("search by country finds the destination", async ({ page }) => {
  await openDestinations(page);
  await page.getByRole("searchbox").fill("South Africa");
  await page.waitForURL(/[?&]q=south\+africa|south%20africa/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="cape-town"]')).toContainText(
    "Cape Town, South Africa",
  );
});

test("region and style filters combine with AND semantics", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-region-chip="Asia"]').click();
  await page.waitForURL(/[?&]region=Asia/);
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator("[data-results-count]")).toContainText("2 of 4 destinations");

  await page.locator('[data-style-chip="Coastal"]').click();
  await page.waitForURL(/region=Asia&style=Coastal/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-style-chip="Coastal"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Combined search narrows further (country match keeps Kyoto).
  await page.getByRole("searchbox").fill("japan");
  await page.waitForURL(/[?&]q=japan/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
});

test("style availability comes from database-backed journeys", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-style-chip="Wellness"]').click();
  await page.waitForURL(/style=Wellness/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();

  await page.locator('[data-style-chip="Heritage"]').click();
  await page.waitForURL(/style=Wellness%2CHeritage|style=Heritage%2CWellness/);
  // Styles combine with OR within the facet, AND with Region/search:
  // Wellness matches Amalfi Coast and Heritage matches Rajasthan.
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
  await expect(page.locator('[data-destination-card="rajasthan"]')).toBeVisible();
});

test("direct links, reload and browser history all preserve filter state", async ({ page }) => {
  await page.goto("/destinations?region=Asia&style=Culture");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-style-chip="Culture"]')).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();

  // Add Heritage (OR within the Style facet): Kyoto + Rajasthan.
  await page.locator('[data-style-chip="Heritage"]').click();
  await page.waitForURL(/style=Culture%2CHeritage|style=Heritage%2CCulture/);
  await expect(visibleCards(page)).toHaveCount(2);

  await page.goBack();
  await expect(page).toHaveURL(/region=Asia&style=Culture/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-style-chip="Heritage"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await page.goForward();
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator('[data-style-chip="Heritage"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("clear filters restores the full canonical collection", async ({ page }) => {
  await page.goto("/destinations?q=kyoto&region=Asia&style=Culture");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator("[data-clear-filters]")).toHaveCount(1);

  await page.locator("[data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(visibleCards(page)).toHaveCount(4);
  await expect(page.locator("[data-clear-filters]")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
});

test("empty result state offers an honest empty message and a clear action", async ({ page }) => {
  await openDestinations(page);
  await page.getByRole("searchbox").fill("Atlantis");
  await page.waitForURL(/q=atlantis/);
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();
  await expect(page.locator("[data-discovery-empty]")).toContainText("Nothing matches");
  await expect(page.locator("[data-results-count]")).toContainText("0 of 4 destinations");
  await expect(visibleCards(page)).toHaveCount(0);

  await page.locator("[data-discovery-empty] [data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(visibleCards(page)).toHaveCount(4);
});

test("unknown and malformed query values are ignored safely", async ({ page }) => {
  await page.goto("/destinations?region=Atlantis&style=Space&q=%20%20");
  await expect(visibleCards(page)).toHaveCount(4);
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await expect(page.locator("[data-clear-filters]")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  for (const chip of await page.locator("[data-region-chip], [data-style-chip]").all()) {
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  }
});

test("canonical journey counts stay intact while filtering", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-region-chip="Asia"]').click();
  await page.waitForURL(/region=Asia/);
  await expect(page.locator('[data-destination-card="kyoto"]')).toContainText("2 journeys");
  await expect(page.locator('[data-destination-card="rajasthan"]')).toContainText("1 journey");

  await page.locator('[data-style-chip="Coastal"]').click();
  await expect(page.locator('[data-destination-card="kyoto"]')).toContainText("2 journeys");
});

test("filter chips scroll inside their own container without page overflow", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile filter container audit");
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openDestinations(page);
    const container = page.locator("[data-scroll-container]").nth(1); // Style row scrolls; Region row fits
    const geometry = await container.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        viewport: window.innerWidth,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      };
    });
    expect(geometry.left).toBeGreaterThanOrEqual(-1);
    expect(geometry.right).toBeLessThanOrEqual(width + 1);
    expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);
    await expectViewportBounds(page);
  }
});

test("discovery stays within the viewport at every required width", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/destinations?region=Asia&style=Coastal&q=kyoto`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
    await expectViewportBounds(page);
  }
});
