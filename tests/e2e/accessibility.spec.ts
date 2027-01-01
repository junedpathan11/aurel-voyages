import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { expectViewportBounds, mobileMenuPanel, mobileMenuSummary } from "./helpers";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"] as const;

test("brand, navigation and actual responsive bounds", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByRole("link", { name: "Aurel Voyages — home" })).toBeVisible();
    await expectViewportBounds(page);
  }

  await expect(page.getByText("Sign in")).toHaveCount(0);
  await expect(page.getByText(/Refine with AI/i)).toHaveCount(0);
  await expect(page.getByText("Journal")).toHaveCount(0);
});

test("axe WCAG 2.2 check with the mobile menu closed", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(results.violations).toEqual([]);
});

test("axe WCAG 2.2 checks on M2 public pages", async ({ page }) => {
  for (const route of [
    "/destinations",
    "/destinations/amalfi-coast",
    "/destinations/rajasthan",
    "/journeys/amalfi-at-your-own-pace",
    "/journeys/kyoto-in-stillness",
  ]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
    expect(results.violations, `axe violations on ${route}`).toEqual([]);
    await expectViewportBounds(page);
  }
});

test("axe WCAG 2.2 check with the mobile menu open", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile drawer only");
  await page.goto("/");
  await page.locator(mobileMenuSummary).click();
  await expect(page.locator(mobileMenuPanel)).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(results.violations).toEqual([]);
});

test("reduced motion keeps content and navigation immediately readable", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop motion audit");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  const headline = page.getByRole("heading", { level: 1 });
  await expect(headline).toBeVisible();
  await expect(headline.locator("span").first()).toHaveCSS("opacity", "1");
  await expect(page.getByRole("link", { name: /Explore destinations/ })).toBeVisible();
  await expect(page.locator(".hero-drift")).toHaveCSS("animation-name", "none");
  await expect(page.locator(".hero-fade").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".reveal-item").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".reveal-item").first()).toHaveCSS("transform", "none");
  await expect(page.getByRole("link", { name: "Destinations", exact: true }).first()).toHaveCSS(
    "transition-property",
    "none",
  );

  const hiddenControls = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("a, button, summary")).flatMap((element) => {
      if (element.closest("details:not([open])") && element.tagName !== "SUMMARY") return [];
      if (element.getClientRects().length === 0) return [];
      let current: HTMLElement | null = element;
      while (current) {
        if (Number(getComputedStyle(current).opacity) === 0) {
          return [{ tag: current.tagName, text: current.textContent?.trim().slice(0, 50) }];
        }
        current = current.parentElement;
      }
      return [];
    }),
  );
  expect(hiddenControls).toEqual([]);
});

test("hero camera drift is finite and no longer than five seconds", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Desktop motion audit");
  await page.goto("/");
  const animation = await page.locator(".hero-drift").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      name: style.animationName,
      duration: style.animationDuration,
      iterations: style.animationIterationCount,
    };
  });
  expect(animation.name).toBe("heroDrift");
  expect(animation.iterations).toBe("1");
  expect(Number.parseFloat(animation.duration) * 1000).toBeLessThanOrEqual(5000);
});

test("default light header has a visible focus indicator", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Light header audit");
  await page.goto("/design-foundation");
  const desktopLink = page.getByRole("link", { name: "Destinations", exact: true }).first();
  await desktopLink.focus();
  await expect
    .poll(() =>
      desktopLink.evaluate((element) => ({
        visible: element.matches(":focus-visible"),
        color: getComputedStyle(element).outlineColor,
        style: getComputedStyle(element).outlineStyle,
        width: getComputedStyle(element).outlineWidth,
      })),
    )
    .toEqual({ visible: true, color: "rgb(122, 98, 56)", style: "solid", width: "2px" });

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design-foundation");
  const summary = page.locator(mobileMenuSummary);
  await summary.focus();
  await expect
    .poll(() =>
      summary.evaluate((element) => ({
        visible: element.matches(":focus-visible"),
        color: getComputedStyle(element).outlineColor,
      })),
    )
    .toEqual({ visible: true, color: "rgb(122, 98, 56)" });
});
