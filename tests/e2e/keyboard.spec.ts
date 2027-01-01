import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds, mobileMenuPanel, mobileMenuSummary } from "./helpers";

const baseURL = "http://127.0.0.1:3000";

/** Snapshot of the currently focused element, for real Tab-traversal tests. */
async function focusedSnapshot(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return null;
    const card = el.closest("[data-destination-card], [data-journey-card]");
    const gallery = el.closest("[data-journey-gallery]");
    return {
      tag: el.tagName.toLowerCase(),
      href: el.getAttribute("href"),
      label: el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 40) ?? "",
      inDestinationCard: el.closest("[data-destination-card]") !== null,
      inJourneyCard: el.closest("[data-journey-card]") !== null,
      inGallery: gallery !== null,
      inCard: card !== null,
    };
  });
}


/** Load plus fonts and a brief settle — enough for client islands to hydrate. */
async function settlePage(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

/**
 * Outline geometry of the focused element: visible 2px focus ring, expanded
 * by offset+width, fully inside the viewport and not clipped by any
 * overflow-hidden/clip ancestor (the M2-03 journey-card regression).
 */
async function focusIndicatorGeometry(page: Page) {
  return page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const expand = parseFloat(style.outlineOffset || "0") + parseFloat(style.outlineWidth || "0");
    const box = {
      left: rect.left - expand,
      right: rect.right + expand,
      top: rect.top - expand,
      bottom: rect.bottom + expand,
    };
    const violations: string[] = [];
    if (box.left < -1 || box.right > window.innerWidth + 1) {
      violations.push(`focus ring outside viewport horizontally: ${JSON.stringify(box)}`);
    }
    let ancestor = el.parentElement;
    while (ancestor && ancestor !== document.body) {
      const aStyle = getComputedStyle(ancestor);
      const aRect = ancestor.getBoundingClientRect();
      const clipsX = aStyle.overflowX === "hidden" || aStyle.overflowX === "clip";
      const clipsY = aStyle.overflowY === "hidden" || aStyle.overflowY === "clip";
      if (clipsX && (box.left < aRect.left - 1 || box.right > aRect.right + 1)) {
        violations.push(`focus ring clipped horizontally by ${ancestor.tagName}`);
      }
      if (clipsY && (box.top < aRect.top - 1 || box.bottom > aRect.bottom + 1)) {
        violations.push(`focus ring clipped vertically by ${ancestor.tagName}`);
      }
      ancestor = ancestor.parentElement;
    }
    return {
      outlineWidth: style.outlineWidth,
      outlineStyle: style.outlineStyle,
      outlineOffset: style.outlineOffset,
      violations,
    };
  });
}

test("destination cards are single Tab stops with unclipped focus and Enter activation", async ({
  page,
}) => {
  await page.goto("/destinations");
  await settlePage(page);

  const expectedHrefs = await page
    .locator("[data-destination-card] > a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));

  const visited: string[] = [];
  let firstCardGeometry:
    | Awaited<ReturnType<typeof focusIndicatorGeometry>>
    | null = null;
  for (let tab = 0; tab < 40 && visited.length < expectedHrefs.length; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inDestinationCard && focused.href) {
      if (!firstCardGeometry) firstCardGeometry = await focusIndicatorGeometry(page);
      visited.push(focused.href);
    }
  }
  // One stop per card, in DOM order, with no repeats.
  expect(visited, "destination card Tab order").toEqual(expectedHrefs);
  expect(firstCardGeometry?.outlineWidth).toBe("2px");
  expect(firstCardGeometry?.outlineStyle).not.toBe("none");
  expect(firstCardGeometry?.violations).toEqual([]);

  // Tabbing past the last card leaves the card set (no second stop per card).
  await page.keyboard.press("Tab");
  const afterLast = await focusedSnapshot(page);
  expect(afterLast?.inCard ?? false).toBe(false);

  // Real keyboard activation navigates.
  await page.reload();
  await settlePage(page);
  for (let tab = 0; tab < 40; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inDestinationCard) break;
  }
  await expect(page.locator("[data-destination-card='kyoto'] > a")).toBeFocused();
  await page.keyboard.press("Enter");
  await page.waitForURL("**/destinations/kyoto");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Kyoto");
});

test("journey cards are single Tab stops with unclipped focus and Enter activation", async ({
  page,
}) => {
  await page.goto("/destinations/amalfi-coast");
  await settlePage(page);

  const expectedHrefs = await page
    .locator("[data-journey-card] a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(expectedHrefs).toHaveLength(2);

  const visited: string[] = [];
  let firstCardGeometry:
    | Awaited<ReturnType<typeof focusIndicatorGeometry>>
    | null = null;
  for (let tab = 0; tab < 40 && visited.length < expectedHrefs.length; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inJourneyCard && focused.href) {
      if (!firstCardGeometry) firstCardGeometry = await focusIndicatorGeometry(page);
      visited.push(focused.href);
    }
  }
  expect(visited, "journey card Tab order").toEqual(expectedHrefs);
  expect(firstCardGeometry?.outlineWidth).toBe("2px");
  expect(firstCardGeometry?.outlineStyle).not.toBe("none");
  expect(firstCardGeometry?.violations).toEqual([]);

  await page.keyboard.press("Tab");
  const afterLast = await focusedSnapshot(page);
  expect(afterLast?.inCard ?? false).toBe(false);

  // Keyboard activation from the destination page journey card.
  await page.reload();
  await settlePage(page);
  for (let tab = 0; tab < 40; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inJourneyCard) break;
  }
  await page.keyboard.press("Enter");
  await page.waitForURL("**/journeys/**");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("homepage destination cards are each reached exactly once by Tab with visible focus", async ({
  page,
}) => {
  await page.goto("/");
  await settlePage(page);

  const expectedHrefs = await page
    .locator("[data-destination-card] > a")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(expectedHrefs).toHaveLength(4);

  const visited: string[] = [];
  let firstCardGeometry:
    | Awaited<ReturnType<typeof focusIndicatorGeometry>>
    | null = null;
  for (let tab = 0; tab < 80 && visited.length < expectedHrefs.length; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inDestinationCard && focused.href) {
      if (!firstCardGeometry) firstCardGeometry = await focusIndicatorGeometry(page);
      visited.push(focused.href);
    }
  }
  expect(visited, "homepage destination card Tab order").toEqual(expectedHrefs);
  expect(firstCardGeometry?.outlineWidth).toBe("2px");
  expect(firstCardGeometry?.outlineStyle).not.toBe("none");
  expect(firstCardGeometry?.violations).toEqual([]);
});

test("mobile disclosure reaches destinations and homepage anchors from a detail page", async (
  { page },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile cross-page audit");
  await page.goto("/destinations/kyoto");

  const summary = page.locator(mobileMenuSummary);
  const details = page.locator("details").first();
  const panel = page.locator(mobileMenuPanel);
  const links = panel.locator("a");

  await summary.click();
  await expect(details).toHaveAttribute("open", "");
  await expect(panel).toBeVisible();
  // M1 non-modal disclosure behavior is preserved on detail pages too.
  await expect(panel).not.toHaveAttribute("role", "dialog");
  await expect(panel).not.toHaveAttribute("aria-modal", "true");
  await expect(links).toHaveCount(3);
  const hrefs = await links.evaluateAll((anchors) =>
    anchors.map((anchor) => anchor.getAttribute("href")),
  );
  expect(hrefs).toContain("/destinations");
  expect(hrefs).toContain("/#planner-preview");
  expect(hrefs).toContain("/#concierge-preview");

  // Keyboard path: Tab from the summary lands on the first panel link.
  await page.keyboard.press("Tab");
  await expect(links.first()).toBeFocused();

  // Escape closes the disclosure on the detail page as on the homepage.
  await summary.focus();
  await page.keyboard.press("Escape");
  expect(await details.getAttribute("open")).toBeNull();
  await expect(panel).toBeHidden();

  // Cross-page anchor: Planner takes the visitor to the homepage preview,
  // closes the drawer, and transfers focus to the target section.
  await summary.click();
  await expect(panel).toBeVisible();
  await panel.locator('a[href="/#planner-preview"]').click();
  await page.waitForURL(/#planner-preview$/);
  expect(await page.locator("details").first().getAttribute("open")).toBeNull();
  await expect(page.locator("#planner-preview")).toBeFocused();
  await expectViewportBounds(page);

  // Destinations from a detail page reaches the listing route.
  await page.goto("/journeys/amalfi-at-your-own-pace");
  await page.locator(mobileMenuSummary).click();
  await page.locator(`${mobileMenuPanel} a[href="/destinations"]`).click();
  await page.waitForURL("**/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Where to,\s*slowly\?/);
});

test("no-JS mobile disclosure on a detail page stays in flow and reaches homepage anchors", async (
  { browser },
  testInfo,
) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile no-JS cross-page audit");
  const context = await browser.newContext({
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    viewport: { width: 390, height: 844 },
  });

  try {
    const page = await context.newPage();
    await page.goto(`${baseURL}/destinations/kyoto`);
    const panel = page.locator(mobileMenuPanel);
    const summary = page.locator(mobileMenuSummary);
    await summary.click();
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS("position", "static");

    await panel.locator('a[href="/#concierge-preview"]').click();
    await page.waitForURL(/#concierge-preview$/, { waitUntil: "domcontentloaded" });
    const target = page.locator("#concierge-preview");
    await expect(target).toBeFocused();
    // Cross-page navigation loads the homepage fresh, so its disclosure
    // starts closed; reopening proves the no-JS in-flow fallback applies
    // here too and nothing overlays the anchor target.
    await expect(panel).toBeHidden();
    await summary.click();
    await expect(panel).toBeVisible();
    await expect(panel).toHaveCSS("position", "static");

    // Destinations route also works without JS from a detail page.
    await page.goto(`${baseURL}/destinations/kyoto`, { waitUntil: "domcontentloaded" });
    await page.locator(mobileMenuSummary).click();
    await page.locator(`${mobileMenuPanel} a[href="/destinations"]`).click();
    await page.waitForURL("**/destinations", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Where to,\s*slowly\?/);
  } finally {
    await context.close();
  }
});

test("gallery controls are reached by Tab in order, keep focus, and activate by keyboard", async ({
  page,
}) => {
  await page.goto("/journeys/amalfi-at-your-own-pace");
  await settlePage(page);
  const gallery = page.locator("[data-journey-gallery]");
  await expect(gallery).toContainText("1 of 2");

  // Real Tab traversal: prev, next, then thumbnails — each exactly once.
  const visited: string[] = [];
  let nextGeometry: Awaited<ReturnType<typeof focusIndicatorGeometry>> | null = null;
  let enteredGallery = false;
  for (let tab = 0; tab < 80; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inGallery && focused.tag === "button") {
      enteredGallery = true;
      visited.push(focused.label);
      if (focused.label.startsWith("Next image") && !nextGeometry) {
        nextGeometry = await focusIndicatorGeometry(page);
      }
    } else if (enteredGallery && !focused?.inGallery) {
      break;
    }
  }
  expect(visited).toHaveLength(4);
  expect(visited[0]).toContain("Previous image");
  expect(visited[1]).toContain("Next image");
  expect(visited[2]).toContain("Show image 1");
  expect(visited[3]).toContain("Show image 2");
  expect(nextGeometry?.outlineWidth).toBe("2px");
  expect(nextGeometry?.outlineStyle).not.toBe("none");

  // Keyboard activation keeps focus on the activated control.
  await page.reload();
  await settlePage(page);
  for (let tab = 0; tab < 80; tab += 1) {
    await page.keyboard.press("Tab");
    const focused = await focusedSnapshot(page);
    if (focused?.inGallery && focused.label.startsWith("Next image")) break;
  }
  await page.keyboard.press("Enter");
  await expect(gallery).toContainText("2 of 2");
  await expect(gallery.getByRole("button", { name: /Next image/ })).toBeFocused();

  // Arrow keys move between images while focus is inside the gallery.
  await page.keyboard.press("ArrowLeft");
  await expect(gallery).toContainText("1 of 2");
  await expect(gallery.getByRole("button", { name: /Next image/ })).toBeFocused();

  // Thumbnail activation by keyboard updates position and aria-current.
  await page.keyboard.press("Tab");
  await expect(gallery.getByRole("button", { name: /Show image 1/ })).toBeFocused();
  await page.keyboard.press("Tab");
  const thumb2 = gallery.getByRole("button", { name: /Show image 2/ });
  await expect(thumb2).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(gallery).toContainText("2 of 2");
  await expect(thumb2).toHaveAttribute("aria-current", "true");
  await expect(thumb2).toBeFocused();
});
