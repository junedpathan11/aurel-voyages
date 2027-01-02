import { expect, test } from "@playwright/test";
import { identityForTest } from "./identity";

const publicRoutes = [
  "/",
  "/destinations",
  "/destinations/kyoto",
  "/journeys/amalfi-at-your-own-pace",
  "/planner",
  "/concierge",
];

test("public route types have unique titles, descriptions, canonical and social metadata", async ({
  page,
}) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const route of publicRoutes) {
    await page.goto(route);
    const title = await page.title();
    const description = await page.locator('meta[name="description"]').getAttribute("content");
    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    const ogTitle = await page.locator('meta[property="og:title"]').getAttribute("content");
    const ogUrl = await page.locator('meta[property="og:url"]').getAttribute("content");
    const twitterCard = await page.locator('meta[name="twitter:card"]').getAttribute("content");
    expect(title.length).toBeGreaterThan(0);
    expect(description?.length).toBeGreaterThan(20);
    expect(canonical).toBeTruthy();
    expect(new URL(canonical!).pathname).toBe(route === "/" ? "/" : route);
    expect(ogTitle).toBeTruthy();
    expect(ogUrl).toBe(canonical);
    expect(twitterCard).toBe("summary_large_image");
    titles.add(title);
    descriptions.add(description!);
  }
  expect(titles.size).toBe(publicRoutes.length);
  expect(descriptions.size).toBe(publicRoutes.length);
});

test("filtered discovery stays usable while canonicalizing and excluding facet URLs from indexing", async ({
  page,
}) => {
  await page.goto("/destinations");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index/);
  await page.goto("/destinations?q=Kyoto");
  await expect(page.locator("[data-destination-card]")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    /\/destinations$/,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /follow/);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);

  await page.goto("/destinations?region=Asia");
  await expect(page.locator("[data-destination-card]")).toHaveCount(2);
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);

  await page.goto("/destinations");
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
});

test("sitemap and robots expose only public canonical routes", async ({ request }) => {
  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.status()).toBe(200);
  const sitemap = await sitemapResponse.text();
  const locations = Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1]);
  expect(locations).toHaveLength(15);
  expect(locations.some((url) => new URL(url!).pathname === "/journeys")).toBe(true);
  expect(locations.some((url) => new URL(url!).pathname === "/concierge")).toBe(true);
  expect(locations.some((url) => new URL(url!).pathname === "/planner")).toBe(true);
  expect(locations.filter((url) => new URL(url!).pathname.startsWith("/journeys/"))).toHaveLength(6);
  expect(locations.filter((url) => new URL(url!).pathname.startsWith("/destinations/"))).toHaveLength(4);
  expect(sitemap).not.toContain("design-foundation");
  expect(sitemap).not.toContain("/api/");

  const robotsResponse = await request.get("/robots.txt");
  expect(robotsResponse.status()).toBe(200);
  const robots = await robotsResponse.text();
  expect(robots).toContain("Disallow: /api/");
  expect(robots).not.toContain("Disallow: /design-foundation");
  expect(robots).toContain("/sitemap.xml");
});

test("structured data is derived from canonical content without offers or ratings", async ({
  page,
}) => {
  await page.goto("/");
  const homeData = await page.locator('script[type="application/ld+json"]').evaluate((element) =>
    JSON.parse(element.textContent ?? "{}"),
  );
  expect(homeData["@graph"][1]["itemListElement"]).toHaveLength(4);

  await page.goto("/journeys/amalfi-at-your-own-pace");
  const journeyData = await page.locator('script[type="application/ld+json"]').evaluate((element) =>
    JSON.parse(element.textContent ?? "{}"),
  );
  const trip = journeyData["@graph"][0];
  expect(trip["@type"]).toBe("Trip");
  expect(trip.itinerary.itemListElement).toHaveLength(7);
  expect(JSON.stringify(journeyData)).not.toMatch(/aggregateRating|offers|price|availability/i);
});

test("reviewer pages and inquiry responses are excluded and security headers are present", async ({
  page,
  request,
}, testInfo) => {
  await page.goto("/design-foundation");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const response = await page.goto("/concierge");
  const headers = response?.headers() ?? {};
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");

  const inquiryResponse = await request.post("/api/inquiries", {
    data: { malformed: true },
    headers: { "x-aurel-test-client-id": identityForTest(testInfo, "seo") },
  });
  expect(inquiryResponse.status()).toBe(400);
  expect(inquiryResponse.headers()["cache-control"]).toContain("no-store");
  expect(inquiryResponse.headers()["x-robots-tag"]).toContain("noindex");
});
