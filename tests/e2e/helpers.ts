import { expect, type Page } from "@playwright/test";

/** Check real horizontal bounds, including controls that a clipped page could hide. */
export async function expectViewportBounds(page: Page) {
  const violations = await page.evaluate(() => {
    const selectors = [
      "header",
      "header > div",
      "main > section",
      "main section > div",
      "footer > div",
      "main h1",
      "main h2",
      "main h3",
      "[data-hero-picture]",
      "[data-scroll-container]",
      "a",
      "button",
      "summary",
    ].join(",");

    return Array.from(document.querySelectorAll<HTMLElement>(selectors)).flatMap((element) => {
      const style = getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      const inClosedDetails =
        element.closest("details:not([open])") !== null && element.tagName !== "SUMMARY";
      // Filter chips intentionally scroll inside their own bounded container;
      // the container itself is still checked against the viewport.
      const inScrollContainer =
        element.closest("[data-scroll-container]") !== null &&
        !element.hasAttribute("data-scroll-container");
      if (
        inClosedDetails ||
        inScrollContainer ||
        style.display === "none" ||
        style.visibility === "hidden" ||
        rect.width === 0 ||
        rect.height === 0
      ) {
        return [];
      }
      const tolerance = 1;
      if (rect.left < -tolerance || rect.right > window.innerWidth + tolerance) {
        return [
          {
            tag: element.tagName,
            label: element.getAttribute("aria-label") ?? element.textContent?.trim().slice(0, 60),
            left: Math.round(rect.left),
            right: Math.round(rect.right),
            viewport: window.innerWidth,
          },
        ];
      }
      return [];
    });
  });

  expect(violations, "elements clipped outside the actual viewport").toEqual([]);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, "document horizontal overflow").toBeLessThanOrEqual(1);
}

export async function expectHeroViewport(page: Page) {
  const bounds = await page
    .locator('section[aria-label="Aurel Voyages introduction"]')
    .evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, viewport: window.innerHeight };
    });
  expect(bounds.top, "hero starts at the viewport top").toBe(0);
  expect(bounds.bottom, "hero reaches the actual viewport bottom").toBe(bounds.viewport);
}

export async function expectDrawerViewport(page: Page) {
  const panel = page.locator(mobileMenuPanel);
  const bounds = await panel.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const header = element.closest("header")?.getBoundingClientRect();
    const hit = document.elementFromPoint(window.innerWidth / 2, window.innerHeight - 2);
    return {
      top: rect.top,
      bottom: rect.bottom,
      headerBottom: header?.bottom ?? 0,
      viewport: window.innerHeight,
      bottomHitInside: element.contains(hit),
    };
  });
  expect(bounds.top, "drawer starts below the mobile header").toBe(bounds.headerBottom);
  expect(bounds.bottom, "drawer reaches the actual viewport bottom").toBe(bounds.viewport);
  expect(bounds.bottomHitInside, "drawer is not clipped by the hero").toBe(true);
}

export async function resetScroll(page: Page) {
  await page.evaluate(() => {
    // Evidence must not capture a smooth-scroll intermediate position.
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(100);
}

export async function settleForEvidence(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = "auto";
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
  // Let the finite hero move finish so evidence shows its final framed state.
  await page.waitForTimeout(5000);

  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await page.waitForTimeout(100);
  }
  await resetScroll(page);
  await page.waitForTimeout(300);
}

export const mobileMenuSummary = 'summary[aria-label="Navigation menu"]';
export const mobileMenuPanel = "[data-mobile-menu]";
