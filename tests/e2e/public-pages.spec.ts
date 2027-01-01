import { expect, test } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

const DESTINATIONS = [
  { slug: "kyoto", name: "Kyoto", country: "Japan", journeys: 2 },
  { slug: "rajasthan", name: "Rajasthan", country: "India", journeys: 1 },
  { slug: "amalfi-coast", name: "Amalfi Coast", country: "Italy", journeys: 2 },
  { slug: "cape-town", name: "Cape Town", country: "South Africa", journeys: 1 },
] as const;

const JOURNEYS = [
  { slug: "kyoto-in-stillness", title: "Kyoto, in stillness", days: 4, destinationSlug: "kyoto" },
  { slug: "kyoto-and-the-kansai-coast", title: "Kyoto & the Kansai coast", days: 6, destinationSlug: "kyoto" },
  { slug: "rajasthan-in-color", title: "Rajasthan, in color", days: 5, destinationSlug: "rajasthan" },
  { slug: "amalfi-at-your-own-pace", title: "Amalfi, at your own pace", days: 7, destinationSlug: "amalfi-coast" },
  { slug: "amalfi-slow-days", title: "Amalfi slow days", days: 4, destinationSlug: "amalfi-coast" },
  { slug: "cape-town-and-the-winelands", title: "Cape Town & the Winelands", days: 5, destinationSlug: "cape-town" },
] as const;

test("homepage destination cards and featured journey are functional database links", async ({
  page,
}) => {
  await page.goto("/");
  for (const destination of DESTINATIONS) {
    const card = page.locator(`[data-destination-card="${destination.slug}"]`);
    await expect(card).toBeVisible();
    await expect(card).toContainText(`${destination.name}, ${destination.country}`);
    await expect(card).toContainText(
      destination.journeys === 1 ? "1 journey" : `${destination.journeys} journeys`,
    );
    await expect(card.locator("> a")).toHaveAttribute(
      "href",
      `/destinations/${destination.slug}`,
    );
  }

  await page.getByRole("link", { name: "View this journey" }).click();
  await page.waitForURL(/\/journeys\/amalfi-at-your-own-pace$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Amalfi, at your own pace",
  );
  await expect(page.locator("main")).toContainText(
    "7 days · 6 nights · Private villa · Small group",
  );
});

test("destination listing renders four canonical cards with functional discovery controls", async ({
  page,
}, testInfo) => {
  await page.goto("/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  await expect(page.locator("[data-destination-card]")).toHaveCount(4);
  for (const destination of DESTINATIONS) {
    await expect(
      page.locator(`[data-destination-card="${destination.slug}"]`),
    ).toContainText(destination.name);
  }
  await expect(page.getByRole("searchbox")).toBeVisible();
  await expect(page.locator("[data-region-chip]")).toHaveCount(3);
  await expect(page.locator("[data-style-chip]")).toHaveCount(5);
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");

  // Desktop nav marks Destinations current on the listing page. (The
  // desktop nav is hidden in the mobile project, where role queries do
  // not surface it.)
  if (testInfo.project.name === "chromium-desktop") {
    await expect(
      page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: "Destinations" }),
    ).toHaveAttribute("aria-current", "page");
  }
});

test("two-column destination grid on desktop collapses to one column on mobile", async ({
  page,
}, testInfo) => {
  await page.goto("/destinations");
  const cards = page.locator("[data-destination-card]");
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first && second).toBeTruthy();
  if (!first || !second) return;
  if (testInfo.project.name === "chromium-desktop") {
    // Second card sits beside the first, not below it.
    expect(second.x).toBeGreaterThan(first.x + 100);
    expect(Math.abs(second.y - first.y)).toBeLessThan(120);
  } else {
    expect(second.y).toBeGreaterThan(first.y + 100);
  }
});

test("every destination detail renders directly with breadcrumb, overview and journey cards", async ({
  page,
}) => {
  for (const destination of DESTINATIONS) {
    await page.goto(`/destinations/${destination.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(destination.name);
    const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(breadcrumb).toBeVisible();
    await expect(breadcrumb).toContainText("Destinations");
    await expect(breadcrumb.locator("[aria-current='page']")).toContainText(destination.name);

    const expected = JOURNEYS.filter((j) => j.destinationSlug === destination.slug);
    const cards = page.locator("[data-journey-card]");
    await expect(cards).toHaveCount(expected.length);
    for (const journey of expected) {
      const card = page.locator(`[data-journey-card="${journey.slug}"]`);
      await expect(card).toContainText(journey.title);
      await expect(card.getByRole("link")).toHaveAttribute("href", `/journeys/${journey.slug}`);
    }
    await expectViewportBounds(page);
  }
});

test("featured journey appears on its destination page with exact canonical metadata", async ({
  page,
}) => {
  await page.goto("/destinations/amalfi-coast");
  const card = page.locator('[data-journey-card="amalfi-at-your-own-pace"]');
  await expect(card).toContainText("7 days · 6 nights · Private villa · Small group");
});

test("every journey detail renders directly with ordered day-by-day itinerary", async ({
  page,
}) => {
  for (const journey of JOURNEYS) {
    await page.goto(`/journeys/${journey.slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(journey.title);

    const dayItems = page.locator("section[aria-labelledby='itinerary-heading'] ol > li");
    await expect(dayItems).toHaveCount(journey.days);
    await expect(dayItems.first()).toContainText("Day 1");
    await expect(dayItems.last()).toContainText(`Day ${journey.days}`);

    // Clear destination link back to the destination detail page.
    const destinationLink = page
      .getByRole("link", { name: new RegExp(DESTINATIONS.find((d) => d.slug === journey.destinationSlug)!.name) })
      .first();
    await expect(destinationLink).toHaveAttribute("href", `/destinations/${journey.destinationSlug}`);

    // The journey links to the real form without submitting from this page.
    await expect(page.locator("#concierge-preview")).toContainText("Share a demo inquiry");
    await expect(page.locator("#concierge-preview a[href='/concierge']")).toBeVisible();
    await expect(page.locator("form")).toHaveCount(0);
    await expectViewportBounds(page);
  }
});

test("unknown destination and journey slugs produce proper 404 responses", async ({ page }) => {
  const destinationResponse = await page.goto("/destinations/does-not-exist");
  expect(destinationResponse?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("unwalked.");

  const journeyResponse = await page.goto("/journeys/does-not-exist");
  expect(journeyResponse?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("unwalked.");
});

test("public pages expose server-rendered titles and metadata", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Aurel Voyages/);
  await page.goto("/destinations");
  await expect(page).toHaveTitle(/Destinations — Aurel Voyages/);
  await page.goto("/destinations/kyoto");
  await expect(page).toHaveTitle(/Kyoto — Aurel Voyages/);
  await page.goto("/journeys/amalfi-at-your-own-pace");
  await expect(page).toHaveTitle(/Amalfi, at your own pace — Aurel Voyages/);
  const description = await page.locator('meta[name="description"]').getAttribute("content");
  expect(description).toContain("private villa");
});

test("public content is present without JavaScript (server-rendered)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3000/destinations");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
    await expect(page.locator("[data-destination-card]")).toHaveCount(4);

    await page.goto("http://127.0.0.1:3000/journeys/amalfi-at-your-own-pace");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Amalfi, at your own pace",
    );
    await expect(page.locator("section[aria-labelledby='itinerary-heading'] ol > li")).toHaveCount(7);
  } finally {
    await context.close();
  }
});

test("journey gallery controls are keyboard accessible and never autoplay", async ({ page }) => {
  await page.goto("/journeys/amalfi-at-your-own-pace");
  const gallery = page.locator("[data-journey-gallery]");
  await expect(gallery).toContainText("1 of 2");
  await expect(gallery).toContainText("Positano at sunset");

  await gallery.getByRole("button", { name: /Next image/ }).focus();
  await page.keyboard.press("Enter");
  await expect(gallery).toContainText("2 of 2");
  await expect(gallery).toContainText("blue hour");

  await page.keyboard.press("ArrowRight");
  await expect(gallery).toContainText("1 of 2");

  await gallery.getByRole("button", { name: /Show image 2/ }).click();
  await expect(gallery).toContainText("2 of 2");
  await gallery.getByRole("button", { name: /Previous image/ }).click();
  await expect(gallery).toContainText("1 of 2");
});

test("public routes respect viewport bounds at all reference widths", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [
      "/destinations",
      "/destinations/kyoto",
      "/journeys/amalfi-at-your-own-pace",
    ]) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expectViewportBounds(page);
    }
  }
});
