import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

async function verifyHero(page: Page, expectedAsset: "wide" | "portrait") {
  const requests: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/_next/image") && request.url().includes("amalfi-hero")) {
      requests.push(request.url());
    }
  });
  await page.goto("/", { waitUntil: "networkidle" });
  const image = page.locator("[data-hero-image]");
  const assetPattern = expectedAsset === "wide" ? /amalfi-hero-wide\.jpg/ : /amalfi-hero-portrait\.jpg/;

  await expect
    .poll(() => image.evaluate((element) => (element as HTMLImageElement).currentSrc))
    .toMatch(assetPattern);
  await expect
    .poll(() =>
      image.evaluate((element) => {
        const img = element as HTMLImageElement;
        return img.complete && img.naturalWidth > 0;
      }),
    )
    .toBe(true);
  await expect(image).toHaveAttribute("loading", "eager");
  expect(
    await image.evaluate((element) => {
      const img = element as HTMLImageElement;
      return img.getAttribute("fetchpriority") ?? img.getAttribute("fetchPriority");
    }),
  ).toBe("high");

  // A picture has one img element; only the selected art-directed rendition
  // should be requested, with no duplicate fallback request.
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatch(assetPattern);
  await expectViewportBounds(page);
}

test("desktop hero uses a loaded wide rendition with priority and one request", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop image audit");
  await verifyHero(page, "wide");
});

test("mobile hero uses a loaded portrait rendition with priority and one request", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile image audit");
  await verifyHero(page, "portrait");
});
