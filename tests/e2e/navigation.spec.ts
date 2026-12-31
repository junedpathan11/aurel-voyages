import { expect, test } from "@playwright/test";
import { expectViewportBounds, mobileMenuPanel, mobileMenuSummary } from "./helpers";

const baseURL = "http://127.0.0.1:3000";

test("mobile drawer traps Tab and Shift+Tab, and Escape restores focus", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile keyboard audit");
  await page.goto("/");
  const summary = page.locator(mobileMenuSummary);
  const details = page.locator("details").first();
  const panel = page.locator(mobileMenuPanel);
  const links = panel.locator("a");

  await summary.click();
  await expect(details).toHaveAttribute("open", "");
  await expect(panel).toBeVisible();
  await expect(links.first()).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(links.last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();

  // Even a programmatic focus escape cannot leave keyboard focus on the page
  // underneath the open drawer.
  await page.getByRole("link", { name: "Aurel Voyages — home" }).evaluate((element) => {
    (element as HTMLElement).focus({ preventScroll: true });
  });
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();

  for (let index = 0; index < 6; index += 1) await page.keyboard.press("Tab");
  expect(
    await page.evaluate(
      ({ summarySelector, panelSelector }) => {
        const active = document.activeElement;
        const summaryElement = document.querySelector(summarySelector);
        const panelElement = document.querySelector(panelSelector);
        return active === summaryElement || Boolean(panelElement?.contains(active));
      },
      { summarySelector: mobileMenuSummary, panelSelector: mobileMenuPanel },
    ),
  ).toBe(true);

  await page.keyboard.press("Escape");
  expect(await details.getAttribute("open")).toBeNull();
  await expect(panel).toBeHidden();
  await expect(summary).toBeFocused();
});

test("selecting a mobile anchor closes the drawer and transfers focus", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile keyboard audit");
  await page.goto("/");
  const details = page.locator("details").first();
  await page.locator(mobileMenuSummary).click();
  const panel = page.locator(mobileMenuPanel);
  await panel.locator("a").first().click();
  await page.waitForURL(/#destinations$/);
  expect(await details.getAttribute("open")).toBeNull();
  await expect(page.locator("#destinations")).toBeFocused();
  await expectViewportBounds(page);
});

test("mobile navigation works without JavaScript", async ({ browser }, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile no-JS audit");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto(`${baseURL}/`);
  const panel = page.locator(mobileMenuPanel);
  await page.locator(mobileMenuSummary).click();
  await expect(panel).toBeVisible();
  await panel.locator("a").first().click();
  await page.waitForURL(/#destinations$/);
  await expect(page.locator("#destinations")).toBeVisible();
  await context.close();
});

test("M1 preview uses honest static states and no misleading routes", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-desktop", "Preview content audit");
  await page.goto("/");
  await expect(page.locator("[data-destination-card] a")).toHaveCount(0);
  await expect(page.locator('a[href="#featured-journey"]')).toHaveCount(0);
  await expect(page.locator('a[href="#design-foundation"]')).toHaveCount(0);
  await expect(page.locator("#design-foundation")).toHaveCount(0);
  await expect(page.getByText("Four regions", { exact: false })).toHaveCount(0);
  await expect(page.getByText("01 / 04", { exact: false })).toHaveCount(0);
  await expect(page.getByText("Featured journey", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Speak with a concierge" })).toHaveAttribute(
    "href",
    "#concierge-preview",
  );
  await expect(page.locator("#planner-preview")).toHaveAttribute("tabindex", "-1");
  await expect(page.locator("#concierge-preview")).toHaveAttribute("tabindex", "-1");

  const hrefs = await page.locator("a").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  for (const route of ["/destinations", "/planner", "/concierge"]) {
    expect(hrefs).not.toContain(route);
  }
  const featuredText = await page.locator("#featured-journey").innerText();
  expect(featuredText.match(/A private villa above the sea/g)).toHaveLength(1);
});
