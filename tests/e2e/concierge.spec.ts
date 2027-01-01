import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds } from "./helpers";

const wcagTags = ["wcag2a", "wcag22aa"] as const;
let clientId = "";

const validInquiry = () => ({
  name: "Ada Lovelace",
  email: `concierge-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`,
  interest: "Kyoto, in stillness",
  message: "I would like to plan a quiet journey.",
  website: "",
});

function identityHeaders(): Record<string, string> {
  return { "x-aurel-test-client-id": clientId };
}

test.beforeEach(async ({ page }, testInfo) => {
  // This header is honored only by the explicitly gated local/test identity
  // mode. A fresh value per test makes repeated suite runs independent.
  clientId = `e2e-${testInfo.testId}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  await page.setExtraHTTPHeaders(identityHeaders());
});

async function openConcierge(page: Page) {
  await page.goto("/concierge");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A journey shaped");
  await expect(page.locator("[data-concierge-form]")).toBeVisible();
}

async function fillValid(page: Page, inquiry = validInquiry()) {
  await page.locator("#concierge-name").fill(inquiry.name);
  await page.locator("#concierge-email").fill(inquiry.email);
  await page.locator("#concierge-interest").fill(inquiry.interest);
  await page.locator("#concierge-message").fill(inquiry.message);
  return inquiry;
}

async function submit(page: Page) {
  await page.locator("[data-concierge-submit]").click();
}

test("concierge fields are labelled, keyboard reachable and axe clean", async ({ page }) => {
  await openConcierge(page);
  for (const field of ["name", "email", "interest", "message"]) {
    await expect(page.locator(`label[for="concierge-${field}"]`)).toBeVisible();
    await expect(page.locator(`#concierge-${field}`)).toBeVisible();
  }
  await page.locator("#concierge-name").focus();
  await page.keyboard.press("Tab");
  await expect(page.locator("#concierge-email")).toBeFocused();
  const focusOutline = await page.locator("#concierge-email").evaluate((element) => {
    const style = getComputedStyle(element);
    return { style: style.outlineStyle, width: style.outlineWidth };
  });
  expect(focusOutline.style).not.toBe("none");
  expect(Number.parseFloat(focusOutline.width)).toBeGreaterThanOrEqual(2);
  await page.keyboard.press("Tab");
  await expect(page.locator("#concierge-interest")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#concierge-message")).toBeFocused();
  await page.keyboard.press("Tab");
  // The labelled honeypot is skipped by Tab; the submit action is next.
  await expect(page.locator("[data-concierge-submit]")).toBeFocused();
  const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(results.violations).toEqual([]);
  await expectViewportBounds(page);
});

test("inline validation exposes errors and preserves keyboard focus", async ({ page }) => {
  await openConcierge(page);
  await submit(page);
  await expect(page.locator("#concierge-name-error")).toHaveText("Enter your name.");
  await expect(page.locator("#concierge-email-error")).toHaveText("Enter a valid email address.");
  await expect(page.locator("#concierge-message-error")).toHaveText("Enter a message.");
  await expect(page.locator("#concierge-name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.locator("#concierge-name")).toBeFocused();
  await page.locator("#concierge-name").fill("Ada");
  await expect(page.locator("#concierge-name-error")).toHaveCount(0);
  const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
  expect(results.violations).toEqual([]);
});

test("valid submission shows an explicit demo-saved success state", async ({ page }) => {
  await openConcierge(page);
  const inquiry = await fillValid(page);
  const responsePromise = page.waitForResponse(
    (response) => response.url().endsWith("/api/inquiries") && response.request().method() === "POST",
  );
  await submit(page);
  const response = await responsePromise;
  expect(response.status()).toBe(201);
  await expect(page.locator("[data-concierge-success]")).toContainText(
    "Demo inquiry saved for review.",
  );
  await expect(page.locator("[data-concierge-success]")).toContainText("No email was sent");
  await expect(page.locator("[data-concierge-success]")).toContainText("no booking was confirmed");
  await expect(page.locator("#concierge-name")).toHaveValue("");
  expect(new URL(page.url()).search).toBe("");
  expect(inquiry.email).toContain("@example.com");
});

test("server field errors preserve every entered value", async ({ page }) => {
  await openConcierge(page);
  const inquiry = await fillValid(page);
  await page.route("**/api/inquiries", (route) =>
    route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        error: "invalid_submission",
        fields: { email: "Enter a valid email address." },
      }),
    }),
  );
  await submit(page);
  await expect(page.locator("#concierge-email-error")).toHaveText("Enter a valid email address.");
  await expect(page.locator("#concierge-name")).toHaveValue(inquiry.name);
  await expect(page.locator("#concierge-email")).toHaveValue(inquiry.email);
  await expect(page.locator("#concierge-message")).toHaveValue(inquiry.message);
  await expect(page.locator("[data-concierge-error]")).toContainText("entries are still here");
});

test("temporary API failures preserve values and do not retry automatically", async ({ page }) => {
  await openConcierge(page);
  const inquiry = await fillValid(page);
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/inquiries") && request.method() === "POST") requests += 1;
  });
  await page.route("**/api/inquiries", (route) =>
    route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: "temporarily_unavailable" }),
    }),
  );
  await submit(page);
  await expect(page.locator("[data-concierge-error]")).toContainText("could not save");
  await expect(page.locator("#concierge-name")).toHaveValue(inquiry.name);
  await expect(page.locator("#concierge-email")).toHaveValue(inquiry.email);
  await expect(page.locator("[data-concierge-submit]")).toBeEnabled();
  await page.waitForTimeout(400);
  expect(requests).toBe(1);
});

test("pending state blocks duplicate submissions and exposes loading", async ({ page }) => {
  await openConcierge(page);
  await fillValid(page);
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/inquiries") && request.method() === "POST") requests += 1;
  });
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/inquiries", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    const firstRequest = page.waitForRequest(
      (request) => request.url().endsWith("/api/inquiries") && request.method() === "POST",
    );
    await submit(page);
    await firstRequest;
    await expect(page.locator("[data-concierge-submit]")).toBeDisabled();
    await expect(page.locator("[data-concierge-loading]")).toBeVisible();
    await page.evaluate(() => {
      const form = document.querySelector<HTMLFormElement>("[data-concierge-form]");
      form?.requestSubmit();
      form?.requestSubmit();
    });
    expect(requests).toBe(1);
    release();
    await expect(page.locator("[data-concierge-success]")).toBeVisible();
    expect(requests).toBe(1);
  } finally {
    release();
  }
});

test("rate-limited state includes Retry-After feedback and never auto-retries", async ({
  page,
  request,
}) => {
  const inquiry = validInquiry();
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const response = await request.post("/api/inquiries", {
      data: inquiry,
      headers: identityHeaders(),
    });
    expect(response.status()).toBe(201);
  }
  await openConcierge(page);
  await fillValid(page, inquiry);
  let requests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/inquiries") && request.method() === "POST") requests += 1;
  });
  await submit(page);
  await expect(page.locator("[data-concierge-error]")).toContainText("Too many attempts");
  await expect(page.locator("[data-concierge-error]")).toContainText("seconds");
  await expect(page.locator("#concierge-name")).toHaveValue(inquiry.name);
  await expect(page.locator("[data-concierge-success]")).toHaveCount(0);
  await page.waitForTimeout(500);
  expect(requests).toBe(1);
});

test("API rejects malformed, oversized, cross-origin and non-JSON attempts after counting", async ({
  request,
}) => {
  const headers = { ...identityHeaders(), "Content-Type": "application/json" };
  const malformed = await request.post("/api/inquiries", {
    headers,
    data: "{not-json",
  });
  expect(malformed.status()).toBe(400);

  const oversized = await request.post("/api/inquiries", {
    headers,
    data: JSON.stringify({ ...validInquiry(), message: "x".repeat(16 * 1024) }),
  });
  expect(oversized.status()).toBe(400);

  const crossOrigin = await request.post("/api/inquiries", {
    headers: { ...headers, Origin: "https://attacker.example" },
    data: validInquiry(),
  });
  expect(crossOrigin.status()).toBe(400);

  const nonJson = await request.post("/api/inquiries", {
    headers: { ...identityHeaders(), "Content-Type": "text/plain" },
    data: "not-json",
  });
  expect(nonJson.status()).toBe(415);
  expect(nonJson.headers()["cache-control"]).toContain("no-store");
});

test("homepage, journey and populated planner CTAs reach the real form without itinerary submission", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Speak with a concierge" })).toHaveAttribute(
    "href",
    "/concierge",
  );
  await expect(page.getByRole("link", { name: "Open concierge form" })).toHaveAttribute(
    "href",
    "/concierge",
  );
  await page.goto("/journeys/amalfi-at-your-own-pace");
  await expect(page.getByRole("link", { name: "Request this journey" })).toHaveAttribute(
    "href",
    "/concierge",
  );
  await page.goto("/planner");
  await page.locator("#planner-destination-select").selectOption("kyoto");
  await page.locator("[data-planner-add-button]").click();
  const cta = page.locator("[data-planner-cta]");
  await expect(cta).toBeEnabled();
  await expect(cta).toHaveAttribute("href", "/concierge");
  let apiRequests = 0;
  page.on("request", (request) => {
    if (request.url().endsWith("/api/inquiries")) apiRequests += 1;
  });
  await cta.click();
  await page.waitForURL(/\/concierge$/);
  await expect(page.locator("[data-concierge-form]")).toBeVisible();
  expect(apiRequests).toBe(0);
  expect(new URL(page.url()).search).toBe("");
});

test("concierge remains within responsive bounds and honors reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openConcierge(page);
    await expectViewportBounds(page);
    const transitions = await page.locator("[data-concierge-form] input, [data-concierge-form] textarea, [data-concierge-form] button").evaluateAll(
      (elements) =>
        elements.flatMap((element) =>
          getComputedStyle(element).transitionProperty === "none" ? [] : [element.tagName],
        ),
    );
    expect(transitions).toEqual([]);
  }
});
