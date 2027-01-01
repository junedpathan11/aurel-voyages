import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { PLANNER_STORAGE_KEY } from "@/lib/planner";
import { expectViewportBounds } from "./helpers";

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22a", "wcag22aa"] as const;

async function openPlanner(page: Page) {
  await page.goto("/planner");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plan your journey");
  await expect(page.locator("main")).toContainText("A journey shaped around you.");
}

async function addDestination(page: Page, id: string) {
  await page.locator("#planner-destination-select").selectOption(id);
  await page.locator("[data-planner-add-button]").click();
}

function stopCard(page: Page, id: string) {
  return page.locator(`[data-planner-stop="${id}"]`);
}

async function expandStop(page: Page, id: string) {
  const toggle = stopCard(page, id).locator('[data-stop-control="toggle"]');
  if (await toggle.isVisible()) {
    if ((await toggle.getAttribute("aria-expanded")) === "false") {
      await toggle.click();
    }
  }
}

test("planner renders the required headings, empty state and disabled CTA", async ({ page }) => {
  await openPlanner(page);
  await expect(page.locator("[data-planner-empty]")).toContainText(
    "Add a destination to begin.",
  );
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  const cta = page.locator("[data-planner-cta]");
  await expect(cta).toHaveText("Request concierge");
  await expect(cta).toBeDisabled();
  await expect(page.locator("main")).toContainText(
    "Inquiry submission is not available yet",
  );
  // The disclosure sits beside the CTA on every viewport, and summary
  // changes are announced through a polite live region.
  await expect(page.locator("[data-planner-disclosure]")).toBeVisible();
  await expect(page.locator("[data-planner-disclosure]")).toContainText(
    "no itinerary is sent",
  );
  await expect(page.locator("[data-planner-summary]")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("[data-planner-summary]")).toHaveAttribute("aria-atomic", "true");
});

test("building the canonical itinerary updates totals, pace and persistence", async ({ page }) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "2 days · 1 destination · Balanced",
  );

  await addDestination(page, "rajasthan");
  await stopCard(page, "rajasthan").locator('[data-stop-control="plus"]').click();
  await expect(stopCard(page, "rajasthan").locator("[data-stop-days]")).toHaveText("3 days");

  await addDestination(page, "amalfi-coast");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );
  await expect(page.locator("[data-save-status]")).toHaveText("Saved in this browser");
  await expect(page.locator("[data-planner-cta]")).toHaveAttribute("href", "/#concierge-preview");
  await expect(page.locator("[data-planner-cta]")).toBeEnabled();

  const stored = await page.evaluate(
    (key) => window.localStorage.getItem(key) as string | null,
    PLANNER_STORAGE_KEY,
  );
  expect(stored).not.toBeNull();
  const parsed = JSON.parse(stored ?? "{}");
  expect(parsed.version).toBe(1);
  expect(parsed.stops).toEqual([
    { destinationId: "kyoto", days: 2 },
    { destinationId: "rajasthan", days: 3 },
    { destinationId: "amalfi-coast", days: 2 },
  ]);
  expect(stored).not.toContain("Kyoto");
});

test("saved itinerary is restored after reload without losing totals", async ({ page }) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await addDestination(page, "rajasthan");
  await stopCard(page, "rajasthan").locator('[data-stop-control="plus"]').click();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "5 days · 2 destinations · Balanced",
  );

  await page.reload();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "5 days · 2 destinations · Balanced",
  );
  await expect(stopCard(page, "kyoto")).toBeVisible();
  await expect(stopCard(page, "rajasthan")).toBeVisible();
  await expect(page.locator("[data-save-status]")).toHaveText("Saved in this browser");
});

test("duplicate destinations and invalid operations are rejected with inline explanations", async ({
  page,
}) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await addDestination(page, "kyoto");
  await expect(page.locator("[data-planner-error]")).toContainText(
    "Kyoto is already in your itinerary",
  );
  await expect(page.locator("[data-planner-timeline] > li")).toHaveCount(1);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "2 days · 1 destination · Balanced",
  );
});

test("per-stop and total duration limits disable controls exactly at the boundaries", async ({
  page,
}) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  const minus = stopCard(page, "kyoto").locator('[data-stop-control="minus"]');
  const plus = stopCard(page, "kyoto").locator('[data-stop-control="plus"]');

  // Starts at two days: minus is enabled, takes the stay to one day, then disables.
  await expect(minus).toBeEnabled();
  await minus.click();
  await expect(stopCard(page, "kyoto").locator("[data-stop-days]")).toHaveText("1 day");
  await expect(minus).toBeDisabled();
  await expect(stopCard(page, "kyoto").locator("[data-limit-note]")).toContainText(
    "Minimum 1 day.",
  );
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "1 day · 1 destination · Active",
  );

  for (let expected = 2; expected <= 7; expected += 1) {
    await plus.click();
    await expect(stopCard(page, "kyoto").locator("[data-stop-days]")).toHaveText(
      `${expected} days`,
    );
  }
  await expect(plus).toBeDisabled();
  await expect(stopCard(page, "kyoto").locator("[data-limit-note]")).toContainText(
    "Maximum 7 days per stay.",
  );
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 1 destination · Relaxed",
  );

  await addDestination(page, "rajasthan");
  const secondPlus = stopCard(page, "rajasthan").locator('[data-stop-control="plus"]');
  for (let click = 0; click < 5; click += 1) {
    await secondPlus.click();
  }
  // Kyoto 7 + Rajasthan 7 = 14-day total maximum: both plus controls disable.
  await expect(stopCard(page, "rajasthan").locator("[data-stop-days]")).toHaveText("7 days");
  await expect(secondPlus).toBeDisabled();
  await expandStop(page, "kyoto");
  await expect(stopCard(page, "kyoto").locator('[data-stop-control="plus"]')).toBeDisabled();
  // Both maximums apply here: the per-stay cap and the 14-day total.
  await expandStop(page, "rajasthan");
  const rajNote = stopCard(page, "rajasthan").locator("[data-limit-note]");
  await expect(rajNote).toBeVisible();
  await expect(rajNote).toContainText("Maximum 7 days per stay.");
  await expect(rajNote).toContainText("14-day itinerary maximum reached.");
  await expandStop(page, "kyoto");
  await expect(stopCard(page, "kyoto").locator("[data-limit-note]")).toContainText(
    "Maximum 7 days per stay.",
  );
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "14 days · 2 destinations · Relaxed",
  );

  await expandStop(page, "rajasthan");
  await stopCard(page, "rajasthan").locator('[data-stop-control="minus"]').click();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "13 days · 2 destinations · Relaxed",
  );
  // At six days with the total back under fourteen, no limit note remains.
  await expect(stopCard(page, "rajasthan").locator("[data-limit-note]")).toHaveCount(0);
  await expect(stopCard(page, "rajasthan").locator('[data-stop-control="plus"]')).toBeEnabled();
});

test("reordering keeps focus on the moved stop through repeated moves and boundaries", async ({
  page,
}) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await addDestination(page, "rajasthan");
  await stopCard(page, "rajasthan").locator('[data-stop-control="plus"]').click();
  await addDestination(page, "amalfi-coast");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );

  async function focusedControl() {
    return page.evaluate(() => {
      const active = document.activeElement as HTMLElement | null;
      return {
        stop:
          active?.closest<HTMLElement>("[data-planner-stop]")?.getAttribute("data-planner-stop") ??
          null,
        control: active?.getAttribute("data-stop-control") ?? null,
      };
    });
  }
  async function order() {
    return page
      .locator("[data-planner-timeline] > li")
      .evaluateAll((items) => items.map((item) => item.getAttribute("data-planner-stop")));
  }

  // Move Kyoto down twice with the keyboard. Focus must stay on Kyoto's own
  // Move down control — not on the neighbouring stop it swaps with.
  await expandStop(page, "kyoto");
  const down = stopCard(page, "kyoto").locator('[data-stop-control="move-down"]');
  await down.focus();
  await page.keyboard.press("Enter");
  await expect.poll(order).toEqual(["rajasthan", "kyoto", "amalfi-coast"]);
  expect(await focusedControl()).toEqual({ stop: "kyoto", control: "move-down" });
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );
  // The moved stop keeps its mobile accordion expansion.
  await expect(stopCard(page, "kyoto").locator('[data-stop-control="toggle"]')).toHaveAttribute(
    "aria-expanded",
    "true",
  );

  // Second move puts Kyoto last: Move down disables, so focus transfers to
  // the enabled Move up control within the same (moved) stop.
  await page.keyboard.press("Enter");
  await expect.poll(order).toEqual(["rajasthan", "amalfi-coast", "kyoto"]);
  expect(await focusedControl()).toEqual({ stop: "kyoto", control: "move-up" });
  await expect(stopCard(page, "kyoto").locator('[data-stop-control="move-down"]')).toBeDisabled();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );

  // Move back up twice: Kyoto ends first and focus transfers to its now
  // enabled Move down control after Move up disables at the boundary.
  await page.keyboard.press("Enter");
  await expect.poll(order).toEqual(["rajasthan", "kyoto", "amalfi-coast"]);
  expect(await focusedControl()).toEqual({ stop: "kyoto", control: "move-up" });

  await page.keyboard.press("Enter");
  await expect.poll(order).toEqual(["kyoto", "rajasthan", "amalfi-coast"]);
  expect(await focusedControl()).toEqual({ stop: "kyoto", control: "move-down" });
  await expect(stopCard(page, "kyoto").locator('[data-stop-control="move-up"]')).toBeDisabled();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "7 days · 3 destinations · Balanced",
  );

  // Persisted order matches the final visual order.
  const stored = await page.evaluate(
    (key) => window.localStorage.getItem(key) as string | null,
    PLANNER_STORAGE_KEY,
  );
  expect(JSON.parse(stored ?? "{}").stops).toEqual([
    { destinationId: "kyoto", days: 2 },
    { destinationId: "rajasthan", days: 3 },
    { destinationId: "amalfi-coast", days: 2 },
  ]);
});

test("the fourteen-day total note is explained separately from the per-stay maximum", async ({
  page,
}) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  const plus = stopCard(page, "kyoto").locator('[data-stop-control="plus"]');
  for (let click = 0; click < 5; click += 1) await plus.click();
  await addDestination(page, "rajasthan");
  const rajPlus = stopCard(page, "rajasthan").locator('[data-stop-control="plus"]');
  for (let click = 0; click < 3; click += 1) await rajPlus.click();
  await addDestination(page, "amalfi-coast");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "14 days · 3 destinations · Relaxed",
  );

  // Amalfi (2 days) is blocked only by the total: the note must say so and
  // must not claim the per-stay maximum.
  const amalfiNote = stopCard(page, "amalfi-coast").locator("[data-limit-note]");
  await expect(amalfiNote).toBeVisible();
  await expect(amalfiNote).toContainText("14-day itinerary maximum reached.");
  await expect(amalfiNote).not.toContainText("Maximum 7 days per stay.");
  await expect(stopCard(page, "amalfi-coast").locator('[data-stop-control="plus"]')).toBeDisabled();

  await expandStop(page, "kyoto");
  const kyotoNote = stopCard(page, "kyoto").locator("[data-limit-note]");
  await expect(kyotoNote).toContainText("Maximum 7 days per stay.");
  await expect(kyotoNote).toContainText("14-day itinerary maximum reached.");
});

test("removing a stop keeps focus on a logical neighbouring control", async ({ page }) => {
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await addDestination(page, "rajasthan");
  await addDestination(page, "amalfi-coast");

  await expandStop(page, "rajasthan");
  await stopCard(page, "rajasthan").locator('[data-stop-control="remove"]').click();
  await expect(page.locator("[data-planner-timeline] > li")).toHaveCount(2);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "4 days · 2 destinations · Balanced",
  );
  const neighbourFocus = await page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    return active?.closest<HTMLElement>("[data-planner-stop]")?.getAttribute("data-planner-stop") ?? null;
  });
  expect(neighbourFocus).toBe("amalfi-coast");

  await stopCard(page, "amalfi-coast").locator('[data-stop-control="remove"]').click();
  const lastFocus = await page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    return active?.closest<HTMLElement>("[data-planner-stop]")?.getAttribute("data-planner-stop") ?? null;
  });
  expect(lastFocus).toBe("kyoto");

  await stopCard(page, "kyoto").locator('[data-stop-control="remove"]').click();
  await expect(page.locator("[data-planner-empty]")).toBeVisible();
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  await expect(page.locator("[data-planner-cta]")).toBeDisabled();
  await expect(page.locator("#planner-destination-select")).toBeFocused();
});

test("invalid saved state recovers to empty with a non-blocking message", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "{not valid json");
  }, PLANNER_STORAGE_KEY);
  await openPlanner(page);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  await expect(page.locator("[data-restoration-message]")).toContainText(
    "could not be read",
  );
  await expect(page.locator("[data-planner-empty]")).toBeVisible();
});

test("malformed but parseable saved state is rejected against the catalog", async ({ page }) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(
      key,
      JSON.stringify({
        version: 1,
        stops: [
          { destinationId: "kyoto", days: 2 },
          { destinationId: "atlantis", days: 2 },
        ],
      }),
    );
  }, PLANNER_STORAGE_KEY);
  await openPlanner(page);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  await expect(page.locator("[data-restoration-message]")).toContainText(
    "unknown destination",
  );
});

test("an existing empty-string saved value is invalid and recovers with a restoration message", async ({
  page,
}) => {
  await page.addInitScript((key) => {
    window.localStorage.setItem(key, "");
  }, PLANNER_STORAGE_KEY);
  await openPlanner(page);
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "0 days · 0 destinations · Not set",
  );
  await expect(page.locator("[data-restoration-message]")).toContainText(
    "could not be read",
  );
  await expect(page.locator("[data-planner-empty]")).toBeVisible();
  // The planner stays usable after recovery.
  await addDestination(page, "kyoto");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "2 days · 1 destination · Balanced",
  );
});

test("storage failures fall back to session-only persistence without crashing", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(Storage.prototype, "getItem", {
      configurable: true,
      value() {
        throw new Error("storage denied");
      },
    });
    Object.defineProperty(Storage.prototype, "setItem", {
      configurable: true,
      value() {
        throw new Error("storage denied");
      },
    });
  });
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await expect(page.locator("[data-planner-summary]")).toHaveText(
    "2 days · 1 destination · Balanced",
  );
  await expect(page.locator("[data-save-status]")).toHaveText("Saved for this session only");
  await expect(page.locator("[data-restoration-message]")).toContainText(
    "session only",
  );
});

test("concierge CTA is disabled when empty and links to the honest preview when valid", async ({
  page,
}) => {
  await openPlanner(page);
  const cta = page.locator("[data-planner-cta]");
  await expect(cta).toBeDisabled();
  await expect(cta).toHaveAttribute("aria-disabled", "true");

  await addDestination(page, "kyoto");
  await expect(cta).toBeEnabled();
  await expect(cta).toHaveAttribute("href", "/#concierge-preview");
  await expect(page.locator("[data-planner-disclosure]")).toBeVisible();
  await expect(page.locator("[data-planner-disclosure]")).toContainText(
    "Inquiry submission is not available yet",
  );
  await cta.click();
  await page.waitForURL(/\/#concierge-preview$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "The art of going further.",
  );
  await expect(page.locator("#concierge-preview")).toContainText(
    "share your journey with a concierge",
  );
  await expect(page.locator("form")).toHaveCount(0);
});

test("planner passes axe and reduced-motion audits", async ({ page }) => {
  await openPlanner(page);
  await page.evaluate(() => document.fonts.ready);
  const empty = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(empty.violations).toEqual([]);

  await addDestination(page, "kyoto");
  await page.evaluate(() => document.fonts.ready);
  const populated = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(populated.violations).toEqual([]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const transitions = await page.evaluate(() =>
    Array.from(document.querySelectorAll<HTMLElement>("button, a, select, input")).flatMap(
      (element) => {
        const style = getComputedStyle(element);
        if (style.transitionProperty === "none") return [];
        return [{ tag: element.tagName, text: element.textContent?.trim().slice(0, 40) }];
      },
    ),
  );
  expect(transitions).toEqual([]);
});

test("mobile planner keeps an accordion, sticky summary and unobstructed final card", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile planner audit");
  await openPlanner(page);
  await addDestination(page, "kyoto");
  await addDestination(page, "rajasthan");

  const summary = page.locator("[data-planner-summary-card]");
  const position = await summary.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return {
      position: style.position,
      bottom: rect.bottom,
      viewport: window.innerHeight,
      paddingBottom: style.paddingBottom,
    };
  });
  expect(position.position).toBe("fixed");
  expect(position.bottom).toBe(position.viewport);
  expect(position.paddingBottom).not.toBe("0px");

  // The final stop card is fully visible above the sticky summary at the
  // bottom of the page.
  await page.evaluate(() => {
    const summaryEl = document.querySelector<HTMLElement>("[data-planner-summary-card]");
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-planner-timeline] > li"),
    );
    const last = cards[cards.length - 1];
    if (!summaryEl || !last) return;
    const delta =
      last.getBoundingClientRect().bottom - (summaryEl.getBoundingClientRect().top - 16);
    window.scrollTo(0, window.scrollY + delta);
  });
  await page.waitForTimeout(300);
  await expectViewportBounds(page);
  const clearance = await page.evaluate(() => {
    const summaryEl = document.querySelector<HTMLElement>("[data-planner-summary-card]");
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-planner-timeline] > li"));
    const last = cards[cards.length - 1];
    if (!summaryEl || !last) return null;
    return {
      cardBottom: last.getBoundingClientRect().bottom,
      summaryTop: summaryEl.getBoundingClientRect().top,
      removeVisible: (() => {
        const button = last.querySelector<HTMLElement>('[data-stop-control="remove"]');
        if (!button) return false;
        const rect = button.getBoundingClientRect();
        return (
          rect.top >= 0 &&
          rect.bottom <= window.innerHeight &&
          rect.bottom <= summaryEl.getBoundingClientRect().top + 1
        );
      })(),
    };
  });
  expect(clearance).not.toBeNull();
  expect(clearance?.cardBottom).toBeLessThanOrEqual(clearance?.summaryTop ?? 0);
  expect(clearance?.removeVisible).toBe(true);

  // Accordion: collapsed by default, expanded toggle reveals duration controls.
  const toggle = stopCard(page, "kyoto").locator('[data-stop-control="toggle"]');
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const panelId = (await toggle.getAttribute("aria-controls")) ?? "";
  const panel = page.locator(`[id="${panelId}"]`);
  await expect(panel).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();

  // Approved mobile control height: every planner control is at least 52px.
  for (const control of ["toggle", "minus", "plus", "move-up", "remove"] as const) {
    const box = await stopCard(page, "kyoto").locator(`[data-stop-control="${control}"]`).boundingBox();
    expect(box, `${control} height`).not.toBeNull();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(52);
  }
  await expect(page.locator("[data-planner-disclosure]")).toBeVisible();
});

test("planner stays within bounds at every required width", async ({ browser }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
    });
    try {
      const page = await context.newPage();
      await page.goto("/planner", { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-planner-empty]")).toBeVisible();
      await expectViewportBounds(page);
      await addDestination(page, "kyoto");
      await expect(page.locator("[data-planner-summary]")).toHaveText(
        "2 days · 1 destination · Balanced",
      );
      await expectViewportBounds(page);
    } finally {
      await context.close();
    }
  }
});

test("planner communicates the JavaScript requirement without breaking no-JS navigation", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/planner");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Plan your journey");
    await expect(page.locator("main")).toContainText("A journey shaped around you.");
    // Playwright's innerText excludes <noscript> content even when it is
    // rendered, so read the notice paragraph's textContent directly.
    const noticeText = await page
      .locator("main noscript p")
      .evaluate((element) => element.textContent ?? "");
    expect(noticeText).toContain("Interactive journey planning requires JavaScript");
    expect(noticeText).toContain("destinations");

    // Public navigation still works without JavaScript.
    await page.locator('summary[aria-label="Navigation menu"]').click();
    await page.locator('[data-mobile-menu] a[href="/destinations"]').click();
    await page.waitForURL("**/destinations");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  } finally {
    await context.close();
  }
});

test("planner destination detail links and navigation stay consistent", async ({ page }) => {
  await openPlanner(page);
  const width = page.viewportSize()?.width ?? 1440;
  if (width < 768) {
    await page.locator('summary[aria-label="Navigation menu"]').click();
  }
  const nav = page.getByRole("navigation", {
    name: width < 768 ? "Mobile primary" : "Primary",
  });
  const plannerLink = nav.locator('a[href="/planner"]');
  await expect(plannerLink).toHaveAttribute("aria-current", "page");
  await expect(plannerLink).toHaveAttribute("href", "/planner");
});

test("real Tab traversal keeps every focused control unobstructed above the fixed summary", async ({
  browser,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile Tab audit");
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 360, height: 640 },
  ]) {
    const context = await browser.newContext({
      viewport,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.goto("/planner", { waitUntil: "domcontentloaded" });
      await expect(page.locator("[data-planner-empty]")).toBeVisible();
      await addDestination(page, "kyoto");
      await addDestination(page, "rajasthan");
      await addDestination(page, "amalfi-coast");
      await expect(page.locator("[data-planner-summary]")).toHaveText(
        "6 days · 3 destinations · Balanced",
      );

      // Walk the real tab order from the destination select, through every
      // stop control and the summary CTA, into the footer controls.
      async function settleScroll() {
        let last = -1;
        for (let attempt = 0; attempt < 40; attempt += 1) {
          const y = await page.evaluate(() => window.scrollY);
          if (y === last) return;
          last = y;
          await page.waitForTimeout(90);
        }
      }
      await page.locator("#planner-destination-select").focus();
      await settleScroll();
      const visited: Array<{
        label: string;
        inViewport: boolean;
        aboveSummary: boolean;
        hitSelf: boolean;
        hitLabel: string;
        inSummary: boolean;
      }> = [];
      let reachedFooter = false;
      for (let step = 0; step < 30; step += 1) {
        await page.keyboard.press("Tab");
        // Focus scrolling is smooth (scroll-behavior: smooth); let it settle
        // at its scroll-padding-aware resting position before measuring.
        await settleScroll();
        const info = await page.evaluate(() => {
          const active = document.activeElement as HTMLElement | null;
          if (!active || active === document.body) return null;
          const summary = document.querySelector<HTMLElement>("[data-planner-summary-card]");
          const rect = active.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          const hit = document.elementFromPoint(cx, cy);
          const stopId =
            active.closest<HTMLElement>("[data-planner-stop]")?.getAttribute("data-planner-stop") ??
            "";
          const control = active.getAttribute("data-stop-control") ?? "";
          return {
            label:
              active.tagName === "SUMMARY" && active.closest("footer")
                ? "footer-summary"
                : `${active.tagName.toLowerCase()}#${active.id || control || stopId}`,
            tag: active.tagName,
            inFooter: Boolean(active.closest("footer")),
            inSummary: Boolean(summary?.contains(active)),
            top: rect.top,
            bottom: rect.bottom,
            viewportHeight: window.innerHeight,
            summaryTop: summary?.getBoundingClientRect().top ?? window.innerHeight,
            hitSelf: hit === active || active.contains(hit),
            hitLabel: hit
              ? `${hit.tagName.toLowerCase()}${hit.getAttribute("data-stop-control") ? `#${hit.getAttribute("data-stop-control")}` : ""}${hit.getAttribute("data-planner-summary-card") !== null ? "#summary-card" : ""}${hit.closest("[data-planner-summary-card]") ? " (in summary)" : ""}`
              : "none",
            focusVisible: active.matches(":focus-visible"),
          };
        });
        if (!info) break;
        if (info.inFooter && info.tag === "SUMMARY") {
          reachedFooter = true;
          visited.push({
            label: info.label,
            inViewport: info.top >= -1 && info.bottom <= info.viewportHeight + 1,
            aboveSummary: info.bottom <= info.summaryTop + 1,
            hitSelf: info.hitSelf,
            hitLabel: info.hitLabel,
            inSummary: info.inSummary,
          });
          break;
        }
        visited.push({
          label: info.label,
          inViewport: info.top >= -1 && info.bottom <= info.viewportHeight + 1,
          aboveSummary: info.bottom <= info.summaryTop + 1,
          hitSelf: info.hitSelf,
          hitLabel: info.hitLabel,
          inSummary: info.inSummary,
        });
      }
      expect(reachedFooter, `footer reached at ${viewport.width}x${viewport.height}`).toBe(true);
      for (const step of visited) {
        expect(step.inViewport, `${step.label} within viewport`).toBe(true);
        expect(step.hitSelf, `${step.label} is the hit target at its centre (actual hit: ${step.hitLabel})`).toBe(true);
        if (!step.inSummary) {
          expect(step.aboveSummary, `${step.label} fully above the fixed summary`).toBe(true);
        }
      }
      // The final stop's remove control was reached by Tab and usable.
      expect(visited.map((step) => step.label).join(" ")).toContain("remove");
    } finally {
      await context.close();
    }
  }
});
