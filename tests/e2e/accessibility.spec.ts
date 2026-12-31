import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("brand, navigation and responsive layout invariants", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Aurel Voyages — home" })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
  }

  await expect(page.getByText("Sign in")).toHaveCount(0);
  await expect(page.getByText(/Refine with AI/i)).toHaveCount(0);
  await expect(page.getByText("Journal")).toHaveCount(0);
});

test("axe accessibility check on M1 foundation", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("reduced motion keeps content immediately readable", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto("/");

  const headline = page.getByRole("heading", { level: 1 });
  await expect(headline).toBeVisible();
  const opacity = await headline.locator("span").first().evaluate((el) => getComputedStyle(el).opacity);
  expect(Number(opacity)).toBe(1);

  await expect(page.getByRole("link", { name: /Explore destinations/ })).toBeVisible();
  await context.close();
});
