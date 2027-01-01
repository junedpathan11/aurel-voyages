import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

async function openDestinations(page: Page) {
  await page.goto("/destinations");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
}

function visibleCards(page: Page) {
  return page.locator("[data-destination-card]");
}

test("search by destination name is case-insensitive and updates the URL", async ({ page }) => {
  await openDestinations(page);
  const search = page.getByRole("searchbox");
  await search.fill("KYOTO");
  await page.waitForURL(/[?&]q=kyoto$/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator("[data-results-count]")).toContainText("1 of 4 destination");

  await search.fill("amalfi coast");
  await page.waitForURL(/[?&]q=amalfi\+coast|amalfi%20coast/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
});

test("search by country finds the destination", async ({ page }) => {
  await openDestinations(page);
  await page.getByRole("searchbox").fill("South Africa");
  await page.waitForURL(/[?&]q=south\+africa|south%20africa/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="cape-town"]')).toContainText(
    "Cape Town, South Africa",
  );
});

test("region and style filters combine with AND semantics", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-region-chip="Asia"]').click();
  await page.waitForURL(/[?&]region=Asia/);
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator("[data-results-count]")).toContainText("2 of 4 destinations");

  await page.locator('[data-style-chip="Coastal"]').click();
  await page.waitForURL(/region=Asia&style=Coastal/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-style-chip="Coastal"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Combined search narrows further (country match keeps Kyoto).
  await page.getByRole("searchbox").fill("japan");
  await page.waitForURL(/[?&]q=japan/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
});

test("style availability comes from database-backed journeys", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-style-chip="Wellness"]').click();
  await page.waitForURL(/style=Wellness/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();

  await page.locator('[data-style-chip="Heritage"]').click();
  await page.waitForURL(/style=Wellness%2CHeritage|style=Heritage%2CWellness/);
  // Styles combine with OR within the facet, AND with Region/search:
  // Wellness matches Amalfi Coast and Heritage matches Rajasthan.
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
  await expect(page.locator('[data-destination-card="rajasthan"]')).toBeVisible();
});

test("direct links, reload and browser history all preserve filter state", async ({ page }) => {
  await page.goto("/destinations?region=Asia&style=Culture");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-style-chip="Culture"]')).toHaveAttribute("aria-pressed", "true");

  await page.reload();
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();

  // Add Heritage (OR within the Style facet): Kyoto + Rajasthan.
  await page.locator('[data-style-chip="Heritage"]').click();
  await page.waitForURL(/style=Culture%2CHeritage|style=Heritage%2CCulture/);
  await expect(visibleCards(page)).toHaveCount(2);

  await page.goBack();
  await expect(page).toHaveURL(/region=Asia&style=Culture/);
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-style-chip="Heritage"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  );

  await page.goForward();
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator('[data-style-chip="Heritage"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("clear filters restores the full canonical collection", async ({ page }) => {
  await page.goto("/destinations?q=kyoto&region=Asia&style=Culture");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator("[data-clear-filters]")).toHaveCount(1);

  await page.locator("[data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(visibleCards(page)).toHaveCount(4);
  await expect(page.locator("[data-clear-filters]")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
});

test("empty result state offers an honest empty message and a clear action", async ({ page }) => {
  await openDestinations(page);
  await page.getByRole("searchbox").fill("Atlantis");
  await page.waitForURL(/q=atlantis/);
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();
  await expect(page.locator("[data-discovery-empty]")).toContainText("Nothing matches");
  await expect(page.locator("[data-results-count]")).toContainText("0 of 4 destinations");
  await expect(visibleCards(page)).toHaveCount(0);

  await page.locator("[data-discovery-empty] [data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(visibleCards(page)).toHaveCount(4);
});

test("unknown and malformed query values are ignored safely", async ({ page }) => {
  await page.goto("/destinations?region=Atlantis&style=Space&q=%20%20");
  await expect(visibleCards(page)).toHaveCount(4);
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await expect(page.locator("[data-clear-filters]")).toHaveCount(0);
  await expect(page.getByRole("searchbox")).toHaveValue("");
  for (const chip of await page.locator("[data-region-chip], [data-style-chip]").all()) {
    await expect(chip).toHaveAttribute("aria-pressed", "false");
  }
});

test("canonical journey counts stay intact while filtering", async ({ page }) => {
  await openDestinations(page);
  await page.locator('[data-region-chip="Asia"]').click();
  await page.waitForURL(/region=Asia/);
  await expect(page.locator('[data-destination-card="kyoto"]')).toContainText("2 journeys");
  await expect(page.locator('[data-destination-card="rajasthan"]')).toContainText("1 journey");

  await page.locator('[data-style-chip="Coastal"]').click();
  await expect(page.locator('[data-destination-card="kyoto"]')).toContainText("2 journeys");
});

test("filter chips scroll inside their own container without page overflow", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile filter container audit");
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openDestinations(page);
    const container = page.locator("[data-scroll-container]").nth(1); // Style row scrolls; Region row fits
    const geometry = await container.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        right: rect.right,
        viewport: window.innerWidth,
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
      };
    });
    expect(geometry.left).toBeGreaterThanOrEqual(-1);
    expect(geometry.right).toBeLessThanOrEqual(width + 1);
    expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);
    await expectViewportBounds(page);
  }
});

test("discovery stays within the viewport at every required width", async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/destinations?region=Asia&style=Coastal&q=kyoto`, {
      waitUntil: "domcontentloaded",
    });
    await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
    await expectViewportBounds(page);
  }
});

/**
 * Hold every RSC navigation response for /destinations until released, so
 * interactions happen deterministically while a server response is still in
 * flight — no timing luck and no delays between interactions.
 */
async function holdNavigationResponses(page: Page) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const responses: string[] = [];
  await page.route("**/destinations*", async (route) => {
    const request = route.request();
    const isRsc = Boolean(request.headers().rsc) || request.url().includes("_rsc=");
    if (isRsc) {
      responses.push(request.url());
      await gate;
    }
    await route.continue();
  });
  return { release, responses };
}

/**
 * Hold only the next Clear-shaped RSC response (/destinations with no
 * q/region/style params) until released, so a test can let the 250ms
 * debounce window elapse while the Clear response is still in flight.
 * Install before the initial navigation: the bare /destinations payload
 * may be prefetched (nav link) and reused by the Clear navigation, so
 * holding from the start guarantees the response the click relies on is
 * the held one on every viewport.
 */
async function holdClearNavigationResponse(page: Page) {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const heldUrls: string[] = [];
  await page.route("**/destinations*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const isRsc = Boolean(request.headers().rsc) || url.searchParams.has("_rsc");
    const isClear =
      isRsc &&
      url.pathname === "/destinations" &&
      !url.searchParams.has("q") &&
      !url.searchParams.has("region") &&
      !url.searchParams.has("style");
    if (isClear) {
      heldUrls.push(request.url());
      await gate;
    }
    await route.continue();
  });
  return { release, heldUrls };
}

test("typing a search then immediately selecting a Region preserves both", async ({ page }) => {
  await page.goto("/destinations");
  const held = await holdNavigationResponses(page);

  const search = page.getByRole("searchbox");
  await search.fill("kyoto");
  // No wait for the debounced search navigation: click while it is pending
  // and while its server response is held in flight.
  await page.locator('[data-region-chip="Asia"]').click();
  held.release();

  await page.waitForURL(/q=kyoto&region=Asia/);
  await expect(search).toHaveValue("kyoto");
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
});

test("rapid successive facet selections accumulate instead of overwriting each other", async ({
  page,
}) => {
  await page.goto("/destinations");
  const held = await holdNavigationResponses(page);

  await page.locator('[data-region-chip="Asia"]').click();
  await page.locator('[data-style-chip="Coastal"]').click();
  await page.locator('[data-region-chip="Europe"]').click();
  held.release();

  await page.waitForURL(/region=Asia%2CEurope&style=Coastal|region=Europe%2CAsia&style=Coastal/);
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-region-chip="Europe"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator('[data-style-chip="Coastal"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByRole("searchbox")).toHaveValue("");
  await expect(visibleCards(page)).toHaveCount(2);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
});

test("a held earlier search response does not overwrite newer typing", async ({ page }) => {
  await page.goto("/destinations");
  const held = await holdNavigationResponses(page);
  const search = page.getByRole("searchbox");

  await search.fill("kyoto");
  // Wait until the debounced navigation is actually in flight (held), then
  // type more before releasing its response.
  await expect.poll(() => held.responses.length).toBeGreaterThanOrEqual(1);
  await search.pressSequentially("x");
  await expect(search).toHaveValue("kyotox");

  held.release();
  // The stale q=kyoto response lands now; the newer input must survive it.
  await expect(search).toHaveValue("kyotox");
  await page.waitForURL(/q=kyotox/);
  await expect(search).toHaveValue("kyotox");
  await expect(visibleCards(page)).toHaveCount(0);
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();
});

test("Clear filters cancels a pending debounced search instead of resurrecting it", async ({
  page,
}) => {
  await page.goto("/destinations?region=Asia");
  await expect(visibleCards(page)).toHaveCount(2);
  const search = page.getByRole("searchbox");

  await search.fill("kyoto");
  // Click Clear immediately, while the typed search is still only pending.
  await page.locator("[data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(page.locator('[data-region-chip="Asia"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(visibleCards(page)).toHaveCount(4);

  // Wait past the debounce window: the cancelled search must not reappear.
  await page.waitForTimeout(400);
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(visibleCards(page)).toHaveCount(4);
});



test("reverse-order Region selection confirms canonically and preserves newer pending search", async ({
  page,
}) => {
  await openDestinations(page);
  const europe = page.locator('[data-region-chip="Europe"]');
  const asia = page.locator('[data-region-chip="Asia"]');
  const search = page.getByRole("searchbox");

  await europe.click();
  await page.waitForURL(/[?&]region=Europe$/);
  await expect(visibleCards(page)).toHaveCount(1);

  // Select Asia second (click order Europe,Asia) with its response held,
  // then type newer pending search input before releasing it.
  const held = await holdNavigationResponses(page);
  await asia.click();
  await expect.poll(() => held.responses.length).toBeGreaterThanOrEqual(1);
  await search.fill("kyoto");
  await expect(search).toHaveValue("kyoto");

  // The server confirms region=Asia,Europe (catalog order). That canonical
  // identity must match the issued navigation, not be treated as an
  // external navigation that erases the pending search or its debounce.
  held.release();
  await page.waitForURL(/[?&]q=kyoto&region=Asia%2CEurope/);
  await expect(search).toHaveValue("kyoto");
  await expect(asia).toHaveAttribute("aria-pressed", "true");
  await expect(europe).toHaveAttribute("aria-pressed", "true");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="kyoto"]')).toBeVisible();
});

test("reverse-order Style selection confirms canonically and preserves newer pending search", async ({
  page,
}) => {
  await openDestinations(page);
  const wellness = page.locator('[data-style-chip="Wellness"]');
  const heritage = page.locator('[data-style-chip="Heritage"]');
  const search = page.getByRole("searchbox");

  await wellness.click();
  await page.waitForURL(/[?&]style=Wellness$/);
  await expect(visibleCards(page)).toHaveCount(1);

  // Select Heritage second (click order Wellness,Heritage) with its
  // response held, then type newer pending search input before release.
  const held = await holdNavigationResponses(page);
  await heritage.click();
  await expect.poll(() => held.responses.length).toBeGreaterThanOrEqual(1);
  await search.fill("rajasthan");
  await expect(search).toHaveValue("rajasthan");

  // Server canonical order is Heritage,Wellness; the confirmation must
  // preserve the newer search input and its pending debounce.
  held.release();
  await page.waitForURL(/[?&]q=rajasthan&style=Heritage%2CWellness/);
  await expect(search).toHaveValue("rajasthan");
  await expect(heritage).toHaveAttribute("aria-pressed", "true");
  await expect(wellness).toHaveAttribute("aria-pressed", "true");
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="rajasthan"]')).toBeVisible();
});

test("Clear filters after revisiting a previously issued URL does not resurrect the pending search", async ({
  page,
}) => {
  await openDestinations(page);
  const asia = page.locator('[data-region-chip="Asia"]');
  const europe = page.locator('[data-region-chip="Europe"]');
  const search = page.getByRole("searchbox");

  // Build a history in which the bare /destinations URL has already been
  // issued (and confirmed) once in this session.
  await asia.click();
  await page.waitForURL(/[?&]region=Asia$/);
  await expect(visibleCards(page)).toHaveCount(2);
  await asia.click();
  await page.waitForURL(/\/destinations$/);
  await expect(visibleCards(page)).toHaveCount(4);
  await europe.click();
  await page.waitForURL(/[?&]region=Europe$/);
  await expect(visibleCards(page)).toHaveCount(1);

  // Type, then immediately Clear: the pending debounced search must be
  // cancelled as a reset intent, not resurrected from stale intended state.
  await search.fill("kyoto");
  await page.locator("[data-clear-filters]").click();
  await page.waitForURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(europe).toHaveAttribute("aria-pressed", "false");
  await expect(asia).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await expect(visibleCards(page)).toHaveCount(4);

  await page.waitForTimeout(450);
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(visibleCards(page)).toHaveCount(4);
});

test("a held Clear response beyond the debounce window cannot let the pending search fire", async ({
  page,
}) => {
  const held = await holdClearNavigationResponse(page);
  await openDestinations(page);
  await page.locator('[data-region-chip="Europe"]').click();
  await page.waitForURL(/[?&]region=Europe$/);
  await expect(visibleCards(page)).toHaveCount(1);

  const search = page.getByRole("searchbox");
  const europe = page.locator('[data-region-chip="Europe"]');

  await search.fill("kyoto");
  await page.locator("[data-clear-filters]").click();

  // The Clear activation is a synchronous reset intent: input and chips
  // clear immediately, while the Clear response is still held in flight.
  await expect(search).toHaveValue("");
  await expect(europe).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => held.heldUrls.length).toBeGreaterThanOrEqual(1);

  // Let the debounce window elapse with the response still held. If the
  // pending search had not been cancelled synchronously, it would fire
  // here and resurrect ?q=kyoto&region=Europe.
  await page.waitForTimeout(450);
  await expect(search).toHaveValue("");
  await expect(europe).toHaveAttribute("aria-pressed", "false");

  held.release();
  await page.waitForURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(europe).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("[data-results-count]")).toContainText("Four destinations");
  await expect(visibleCards(page)).toHaveCount(4);

  await page.waitForTimeout(450);
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(visibleCards(page)).toHaveCount(4);
});

test("empty-state Clear filters cancels a pending search after previously issued URLs", async ({
  page,
}) => {
  await openDestinations(page);
  const asia = page.locator('[data-region-chip="Asia"]');
  const europe = page.locator('[data-region-chip="Europe"]');
  const search = page.getByRole("searchbox");

  // Same previously-issued bare URL history as the header-Clear sequence.
  await asia.click();
  await page.waitForURL(/[?&]region=Asia$/);
  await asia.click();
  await page.waitForURL(/\/destinations$/);
  await europe.click();
  await page.waitForURL(/[?&]region=Europe$/);

  // Commit an empty result set so the empty-state Clear entry point renders.
  await search.fill("atlantis");
  await page.waitForURL(/[?&]q=atlantis&region=Europe/);
  await expect(visibleCards(page)).toHaveCount(0);
  await expect(page.locator("[data-discovery-empty]")).toBeVisible();

  // Type a new pending search, then activate the empty-state Clear link
  // before the debounce fires.
  await search.fill("kyoto");
  await page
    .locator("[data-discovery-empty] [data-clear-filters]")
    .click();
  await page.waitForURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(europe).toHaveAttribute("aria-pressed", "false");
  await expect(visibleCards(page)).toHaveCount(4);

  await page.waitForTimeout(450);
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(visibleCards(page)).toHaveCount(4);
});

test("browser back cancels a pending search and forward restores committed state", async ({
  page,
}) => {
  await openDestinations(page);
  await page.locator('[data-region-chip="Europe"]').click();
  await page.waitForURL(/[?&]region=Europe/);
  await expect(visibleCards(page)).toHaveCount(1);

  const search = page.getByRole("searchbox");
  await search.fill("kyoto");

  await page.goBack();
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");
  await expect(page.locator('[data-region-chip="Europe"]')).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await expect(visibleCards(page)).toHaveCount(4);

  // Past the debounce window the cancelled typing must not reappear.
  await page.waitForTimeout(400);
  await expect(page).toHaveURL(/\/destinations$/);
  await expect(search).toHaveValue("");

  await page.goForward();
  await expect(page).toHaveURL(/[?&]region=Europe/);
  await expect(search).toHaveValue("");
  await expect(page.locator('[data-region-chip="Europe"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(visibleCards(page)).toHaveCount(1);
  await expect(page.locator('[data-destination-card="amalfi-coast"]')).toBeVisible();
});

test("mobile filter chips are 52px tall and focus outlines are not clipped by their containers", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== "chromium-mobile", "Mobile chip audit");
  await page.setViewportSize({ width: 390, height: 844 });
  await openDestinations(page);

  const search = page.getByRole("searchbox");
  await search.focus();
  await page.keyboard.press("Tab");
  const asia = page.locator('[data-region-chip="Asia"]');
  await expect(asia).toBeFocused();

  async function outlineGeometry(chip: ReturnType<typeof page.locator>) {
    return chip.evaluate((element) => {
      const container = element.closest<HTMLElement>("[data-scroll-container]");
      const chipRect = element.getBoundingClientRect();
      const box = container?.getBoundingClientRect();
      return {
        height: chipRect.height,
        outlineWidth: getComputedStyle(element).outlineWidth,
        outlineOffset: getComputedStyle(element).outlineOffset,
        focusVisible: element.matches(":focus-visible"),
        topGap: box ? chipRect.top - box.top : -1,
        bottomGap: box ? box.bottom - chipRect.bottom : -1,
        leftGap: box ? chipRect.left - box.left : -1,
        rightGap: box ? box.right - chipRect.right : -1,
      };
    });
  }

  const asiaGeometry = await outlineGeometry(asia);
  expect(asiaGeometry.height).toBeGreaterThanOrEqual(52);
  expect(asiaGeometry.focusVisible).toBe(true);
  expect(asiaGeometry.outlineWidth).toBe("2px");
  expect(asiaGeometry.outlineOffset).toBe("2px");
  // 2px outline at 2px offset needs 4px of clearance inside the container.
  expect(asiaGeometry.topGap).toBeGreaterThanOrEqual(4);
  expect(asiaGeometry.bottomGap).toBeGreaterThanOrEqual(4);

  // Tab to the last Style chip (the container scrolls; outline stays inside).
  for (let tab = 0; tab < 7; tab += 1) {
    await page.keyboard.press("Tab");
  }
  const nature = page.locator('[data-style-chip="Nature"]');
  await expect(nature).toBeFocused();
  const natureGeometry = await outlineGeometry(nature);
  expect(natureGeometry.height).toBeGreaterThanOrEqual(52);
  expect(natureGeometry.focusVisible).toBe(true);
  expect(natureGeometry.rightGap).toBeGreaterThanOrEqual(4);
  expect(natureGeometry.topGap).toBeGreaterThanOrEqual(4);
  expect(natureGeometry.bottomGap).toBeGreaterThanOrEqual(4);
  await expectViewportBounds(page);
});
