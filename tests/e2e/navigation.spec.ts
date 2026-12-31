import { expect, test, type Locator } from "@playwright/test";
import { expectViewportBounds, mobileMenuPanel, mobileMenuSummary } from "./helpers";

const baseURL = "http://127.0.0.1:3000";

async function expectUnobstructed(locator: Locator, block: "start" | "center" = "center") {
  await locator.evaluate((element, block) => element.scrollIntoView({ block }), block);
  const result = await locator.evaluate((element, block) => {
    const visibleRect = Array.from(element.getClientRects()).find(
      (rect) =>
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight,
    );
    const rect = visibleRect ?? element.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y =
      block === "start"
        ? Math.max(1, Math.min(rect.top + 20, window.innerHeight - 1))
        : Math.max(1, Math.min(rect.top + rect.height / 2, window.innerHeight - 1));
    const hit = document.elementFromPoint(x, y);
    return {
      hitInside: element.contains(hit),
      hit: hit?.outerHTML.slice(0, 120) ?? null,
      top: rect.top,
      bottom: rect.bottom,
      viewport: window.innerHeight,
    };
  }, block);
  expect(
    result.hitInside,
    `expected the element to receive the pointer hit test: ${JSON.stringify(result)}`,
  ).toBe(true);
}

test("mobile disclosure supports Escape, summary toggling, and outside pointer dismissal", async (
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
  await expect(summary).toBeFocused();
  await expect(panel).not.toHaveAttribute("role", "dialog");
  await expect(panel).not.toHaveAttribute("aria-modal", "true");

  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(summary).toBeFocused();

  await summary.focus();
  await page.keyboard.press("Escape");
  expect(await details.getAttribute("open")).toBeNull();
  await expect(panel).toBeHidden();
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

  // An outside pointer interaction dismisses the fixed JavaScript drawer.
  await summary.click();
  await expect(panel).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.mouse.click(10, 10);
  await expect(details).not.toHaveAttribute("open", "");
  await expect(panel).toBeHidden();
  await expect(summary).not.toHaveAttribute("aria-expanded", "true");
});

test("tabbing from the last mobile link closes the drawer and preserves CTA focus", async (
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
  await expect(summary).toHaveAttribute("aria-expanded", "true");
  await expect(summary).toBeFocused();
  await expect(links).toHaveCount(3);
  for (let index = 0; index < 3; index += 1) {
    await page.keyboard.press("Tab");
    await expect(links.nth(index)).toBeFocused();
  }
  await expect(links.last()).toBeFocused();

  const cta = page.getByRole("link", { name: "Explore destinations", exact: true });
  await page.keyboard.press("Tab");
  await expect(cta).toBeFocused();
  await expect(details).not.toHaveAttribute("open", "");
  await expect(panel).toBeHidden();
  await expect(cta).toBeFocused();
  await expectUnobstructed(cta);
  await expect(cta).toBeFocused();
});

test("mobile-to-desktop resizing closes the disclosure and releases focus", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile resize audit");
  await page.goto("/");
  const summary = page.locator(mobileMenuSummary);
  const details = page.locator("details").first();
  const panel = page.locator(mobileMenuPanel);

  await summary.click();
  await expect(summary).toBeFocused();
  await page.setViewportSize({ width: 1024, height: 900 });

  await expect(details).not.toHaveAttribute("open", "");
  await expect(panel).toBeHidden();
  await expect(panel).not.toHaveAttribute("role", "dialog");
  await expect(page.locator('nav[aria-label="Primary"]')).toBeVisible();
  const desktopLinks = page.locator('nav[aria-label="Primary"] a');
  await expect(desktopLinks.first()).toBeFocused();

  // A queued key event follows desktop navigation, not the hidden mobile panel.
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

test("mobile anchor navigation keeps the no-JS disclosure in normal flow", async (
  { browser },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile no-JS audit");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });

  try {
    const page = await context.newPage();
    for (const hash of ["#destinations", "#planner-preview", "#concierge-preview"] as const) {
      await page.goto(`${baseURL}/`);
      const panel = page.locator(mobileMenuPanel);
      const summary = page.locator(mobileMenuSummary);
      await summary.click();
      await expect(panel).toBeVisible();
      await expect(panel).toHaveCSS("position", "static");
      await panel.locator(`a[href="${hash}"]`).click();
      await page.waitForURL(new RegExp(`${hash}$`), { waitUntil: "domcontentloaded" });

      const target = page.locator(hash);
      await expect(target).toBeFocused();
      await expectUnobstructed(target, "start");
      const geometry = await target.evaluate((element) => {
        const panelElement = document.querySelector("[data-mobile-menu]");
        return {
          panelBottom: panelElement?.getBoundingClientRect().bottom ?? Number.POSITIVE_INFINITY,
          panelPosition: panelElement ? getComputedStyle(panelElement).position : "missing",
          targetTop: element.getBoundingClientRect().top,
        };
      });
      expect(geometry.panelPosition).toBe("static");
      expect(geometry.panelBottom).toBeLessThanOrEqual(geometry.targetTop + 1);
    }

    // The native details box must not resolve the fallback width against its
    // own shrink-to-fit box near the desktop breakpoint.
    for (const width of [600, 767]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`${baseURL}/`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => document.fonts.ready);
      const panel = page.locator(mobileMenuPanel);
      await page.locator(mobileMenuSummary).click();
      await expect(panel).toBeVisible();
      const geometry = await panel.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          top: rect.top,
          position: getComputedStyle(element).position,
          viewport: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(geometry.position).toBe("static");
      expect(geometry.left).toBe(20);
      expect(geometry.top).toBe(64);
      expect(Math.abs(geometry.right - (width - 20))).toBeLessThanOrEqual(1);
      expect(geometry.scrollWidth).toBeLessThanOrEqual(width + 1);
      expect(geometry.viewport).toBe(width);

      await panel.locator('a[href="#destinations"]').click();
      await page.waitForURL(/#destinations$/, { waitUntil: "domcontentloaded" });
      const target = page.locator("#destinations");
      await expect(target).toBeFocused();
      await expect(panel).toHaveCSS("position", "static");
      await expectUnobstructed(target, "start");
    }
  } finally {
    await context.close();
  }
});

test("no-JS anchor navigation stays unobstructed after keyboard focus moves away", async (
  { browser },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile no-JS keyboard audit");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });

  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/`);
    await page.locator(mobileMenuSummary).click();
    await page.locator(`${mobileMenuPanel} a[href="#destinations"]`).click();
    await page.waitForURL(/#destinations$/, { waitUntil: "domcontentloaded" });

    const target = page.locator("#destinations");
    await expect(target).toBeFocused();
    await expectUnobstructed(target, "start");

    // Tab leaves the destination for the next actual control. The open native
    // disclosure must not cover either that control or its expanded links.
    const footerCredits = page.locator("footer details");
    const footerSummary = footerCredits.locator("summary");
    await page.keyboard.press("Tab");
    await expect(footerSummary).toBeFocused();
    await expectUnobstructed(footerSummary);

    await page.keyboard.press("Enter");
    const firstCreditLink = footerCredits.locator("a").first();
    await page.keyboard.press("Tab");
    await expect(firstCreditLink).toBeFocused();
    await expectUnobstructed(firstCreditLink);

    // Returning to the destination after focus has moved away must not reveal
    // the old fixed fallback over its heading or content.
    await expectUnobstructed(target, "start");
  } finally {
    await context.close();
  }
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
