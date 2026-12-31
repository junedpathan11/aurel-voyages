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
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAttribute("role", "dialog");
  await expect(panel).toHaveAttribute("aria-modal", "true");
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
  await expect(panel).not.toHaveAttribute("role", "dialog");
  await expect(panel).not.toHaveAttribute("aria-modal", "true");
  await expect(summary).not.toHaveAttribute("aria-expanded", "true");
  await expect(summary).toBeFocused();

  // Dismissing with the native disclosure control also restores a usable
  // toggle state and leaves focus on the visible summary.
  await summary.click();
  await expect(panel).toBeVisible();
  await summary.click();
  expect(await details.getAttribute("open")).toBeNull();
  await expect(panel).toBeHidden();
  await expect(summary).toBeFocused();
});

test("mobile-to-desktop resizing closes the drawer and releases the focus trap", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile resize audit");
  await page.goto("/");
  const summary = page.locator(mobileMenuSummary);
  const details = page.locator("details").first();
  const panel = page.locator(mobileMenuPanel);

  await summary.click();
  await expect(panel.locator("a").first()).toBeFocused();
  await page.setViewportSize({ width: 1024, height: 900 });

  await expect(details).not.toHaveAttribute("open", "");
  await expect(panel).toBeHidden();
  await expect(panel).not.toHaveAttribute("role", "dialog");
  await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
  const desktopLinks = page.locator('nav[aria-label="Primary"] a');
  await expect(desktopLinks.first()).toBeFocused();

  // A queued key event must not be trapped by the now-hidden mobile panel.
  await page.keyboard.press("Tab");
  await expect(desktopLinks.nth(1)).toBeFocused();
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

test("mobile anchor navigation is unobstructed without JavaScript", async (
  { browser },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile no-JS audit");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();

  for (const [label, hash] of [
    ["Destinations", "#destinations"],
    ["Planner", "#planner-preview"],
    ["Concierge", "#concierge-preview"],
  ] as const) {
    await page.goto(`${baseURL}/`);
    const panel = page.locator(mobileMenuPanel);
    const summary = page.locator(mobileMenuSummary);
    const details = page.locator("details").first();
    await summary.click();
    await expect(panel).toBeVisible();
    await panel.locator(`a[href="${hash}"]`).click();
    await page.waitForURL(new RegExp(`${hash}$`));

    const target = page.locator(hash);
    await expect(target).toBeFocused();
    await expect(panel).toBeHidden();
    const navigation = await target.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(
        window.innerWidth / 2,
        Math.max(1, Math.min(rect.top + 20, window.innerHeight - 1)),
      );
      return {
        top: rect.top,
        bottom: rect.bottom,
        viewport: window.innerHeight,
        targetContainsHit: element.contains(hit),
      };
    });
    expect(navigation.top, `${label} target starts in the viewport`).toBeGreaterThanOrEqual(-1);
    expect(navigation.top, `${label} target is not below the viewport`).toBeLessThan(
      navigation.viewport,
    );
    expect(navigation.targetContainsHit, `${label} target is not covered by the drawer`).toBe(true);

    // The hash remains set after a native anchor click and the native details
    // element remains open. Close that disclosure if needed, then reopen it;
    // focusing the summary must not leave the fallback permanently hidden.
    if ((await details.getAttribute("open")) !== null) {
      await summary.click();
      await expect(panel).toBeHidden();
    }
    await summary.click();
    await expect(panel).toBeVisible();
  }
  await context.close();
});

test("footer credits expose reviewed attribution and Kyoto license terms", async ({ page }) => {
  await page.goto("/");
  const credits = page.locator("footer details");
  await credits.locator("summary").click();
  await expect(credits.locator("li")).toHaveCount(7);
  await expect(credits).toContainText("Independent visual/source-license review approved");
  await expect(credits).toContainText("Basile Morin / CC BY-SA 4.0 / Wikimedia Commons");
  await expect(credits).toContainText("Cropped, resized and converted");
  await expect(credits).toContainText("adapted image distributed under CC BY-SA 4.0");
  await expect(
    credits.locator('a[href="https://creativecommons.org/licenses/by-sa/4.0/"]'),
  ).toHaveCount(1);
  await expect(credits).not.toContainText("Candidate:");
  await expect(credits).not.toContainText("independent approval pending");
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
