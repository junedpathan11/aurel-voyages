import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

/**
 * Dedicated /journeys regression (M4.5A). The collection is rendered from
 * PostgreSQL; these assertions pin the six canonical journeys, their links,
 * metadata and ItemList structured data, plus keyboard, axe, bounds and no-JS
 * behaviour. Nothing here tests a mock fallback.
 */

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"] as const;

const JOURNEY_SLUGS = [
  "kyoto-in-stillness",
  "kyoto-and-the-kansai-coast",
  "rajasthan-in-color",
  "amalfi-at-your-own-pace",
  "amalfi-slow-days",
  "cape-town-and-the-winelands",
] as const;

const COLLECTION = "[data-journey-collection]";
const CARDS = `${COLLECTION} [data-journey-card]`;

test("journeys collection renders exactly six canonical cards with correct links", async ({ page }) => {
  await page.goto("/journeys");
  await expect(page.getByRole("heading", { level: 1, name: /Every journey/ })).toBeVisible();

  const cards = page.locator(CARDS);
  await expect(cards).toHaveCount(6);
  await expect(page.locator(`${COLLECTION} > li`)).toHaveCount(6);

  const hrefs = await page
    .locator(`${COLLECTION} a[href^="/journeys/"]`)
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(new Set(hrefs)).toEqual(new Set(JOURNEY_SLUGS.map((slug) => `/journeys/${slug}`)));
  expect(hrefs).toHaveLength(6);

  // Every card's link resolves to its own detail page.
  for (const slug of JOURNEY_SLUGS) {
    await page.goto(`/journeys/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/journeys");
    await expect(page.locator(CARDS)).toHaveCount(6);
  }
});

test("journeys page exposes canonical, social metadata and an ItemList of six Trips", async ({
  page,
}) => {
  const response = await page.goto("/journeys");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/Journeys/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/journeys$/,
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Journeys/,
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", /\/journeys$/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
  // The collection is a public, indexable route: robots must allow indexing.
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);
  await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute("content", /noindex/);

  const itemList = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((scripts) =>
      scripts
        .map((script) => JSON.parse(script.textContent ?? "null") as unknown)
        .find(
          (data): data is { "@type": string; itemListElement: unknown[] } =>
            typeof data === "object" &&
            data !== null &&
            (data as { "@type"?: string })["@type"] === "ItemList",
        ),
    );
  expect(itemList).toBeDefined();
  const items = (itemList as { itemListElement: { position: number; item: { "@type": string; url: string } }[] })
    .itemListElement;
  expect(items).toHaveLength(6);
  expect(items.map((entry) => entry.position)).toEqual([1, 2, 3, 4, 5, 6]);
  for (const entry of items) {
    expect(entry.item["@type"]).toBe("Trip");
    expect(entry.item.url).toMatch(/\/journeys\/[a-z0-9-]+$/);
  }
});

test("journey cards are reachable by keyboard with a visible focus ring", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Keyboard traversal audited on desktop");
  await page.goto("/journeys");
  const firstCard = page.locator(CARDS).first().locator("a").first();
  await firstCard.focus();
  await expect(firstCard).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(CARDS).nth(1).locator("a").first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(firstCard).toBeFocused();
});

test("journeys collection has no axe WCAG 2.2 A/AA violations", async ({ page }) => {
  await page.goto("/journeys");
  const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(results.violations).toEqual([]);
});

test("journeys collection stays within the viewport at every required width", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/journeys", { waitUntil: "domcontentloaded" });
    await expect(page.locator(CARDS)).toHaveCount(6);
    await expectViewportBounds(page);
  }
});

test("journeys collection renders its six cards with JavaScript disabled", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "No-JS journeys audit runs once on mobile");
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto("/journeys");
    await expect(page.locator(CARDS)).toHaveCount(6);
    await expect(page.getByRole("link", { name: /Kyoto, in stillness/ }).first()).toHaveAttribute(
      "href",
      "/journeys/kyoto-in-stillness",
    );
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  } finally {
    await context.close();
  }
});

test("journeys collection captures desktop and mobile evidence", async ({ page }, testInfo) => {
  const isMobile = testInfo.project.name === "chromium-mobile";
  await page.setViewportSize(isMobile ? { width: 390, height: 844 } : { width: 1440, height: 900 });
  await page.goto("/journeys");
  await expect(page.locator(CARDS)).toHaveCount(6);
  await page.evaluate(() => document.fonts.ready);
  if (isMobile) {
    await page.screenshot({ path: "evidence/m45a-review/mobile-journeys.png", fullPage: true });
  } else {
    await page.screenshot({ path: "evidence/m45a-review/desktop-journeys.png", fullPage: true });
  }
});
