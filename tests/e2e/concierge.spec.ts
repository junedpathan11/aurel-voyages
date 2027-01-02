import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { expectViewportBounds, mobileMenuPanel, mobileMenuSummary } from "./helpers";
import { identityForTest, registerE2EEmail } from "./identity";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22a",
  "wcag22aa",
] as const;
let clientId = "";

const validInquiry = () => {
  const email = `concierge-${Date.now()}-${Math.random().toString(36).slice(2)}@e2e.invalid`;
  registerE2EEmail(clientId, email);
  return {
    name: "Ada Lovelace",
    email,
    interest: "Kyoto, in stillness",
    message: "I would like to plan a quiet journey.",
    website: "",
  };
};

function identityHeaders(): Record<string, string> {
  return { "x-aurel-test-client-id": clientId };
}

test.beforeEach(async ({ page }, testInfo) => {
  // This header is honored only by the explicitly gated local/test identity
  // mode. Register each identity so teardown can remove only its HMAC rows.
  clientId = identityForTest(testInfo, "concierge");
  await page.setExtraHTTPHeaders(identityHeaders());
});

async function openConcierge(page: Page) {
  await page.goto("/concierge");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A journey shaped");
  await expect(page.locator("[data-concierge-form]")).toBeVisible();
  await expect(page.locator("[data-concierge-submit]")).toBeEnabled();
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
  expect(inquiry.email).toContain("@e2e.invalid");
});

test("held server validation focuses the first invalid enabled field and preserves every value", async ({
  page,
}) => {
  await openConcierge(page);
  const entered = { ...(await fillValid(page)), website: "leave-empty@example.com" };
  await page.locator("#concierge-website").fill(entered.website);
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/inquiries", async (route) => {
    await gate;
    await route.fulfill({
      status: 400,
      contentType: "application/json",
      body: JSON.stringify({
        error: "invalid_submission",
        fields: {
          email: "Enter a valid email address.",
          message: "Please add a little more detail.",
        },
      }),
    });
  });

  try {
    const requestPromise = page.waitForRequest(
      (request) => request.url().endsWith("/api/inquiries") && request.method() === "POST",
    );
    await submit(page);
    await requestPromise;
    await expect(page.locator("[data-concierge-submit]")).toBeDisabled();
    await expect(page.locator("#concierge-email")).toBeDisabled();
    await expect(page.locator("[data-concierge-loading]")).toBeVisible();

    release();
    await expect(page.locator("[data-concierge-loading]")).toHaveCount(0);
    const email = page.locator("#concierge-email");
    await expect(email).toBeEnabled();
    await expect(email).toHaveAttribute("aria-describedby", "concierge-email-error");
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#concierge-email-error")).toHaveText(
      "Enter a valid email address.",
    );
    await expect(page.locator("#concierge-email-error")).toBeVisible();
    await expect(email).toBeFocused();

    await expect(page.locator("#concierge-name")).toHaveValue(entered.name);
    await expect(email).toHaveValue(entered.email);
    await expect(page.locator("#concierge-interest")).toHaveValue(entered.interest);
    await expect(page.locator("#concierge-message")).toHaveValue(entered.message);
    await expect(page.locator("#concierge-website")).toHaveValue(entered.website);
    await expect(page.locator("[data-concierge-error]")).toContainText("entries are still here");

    await email.scrollIntoViewIfNeeded();
    const unobstructed = await email.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      return element === hit || element.contains(hit);
    });
    expect(unobstructed).toBe(true);

    const results = await new AxeBuilder({ page }).withTags([...wcagTags]).analyze();
    expect(results.violations).toEqual([]);
  } finally {
    release();
  }
});

test("server-rendered form has no native API action and starts inert", async ({ request }) => {
  const response = await request.get("/concierge");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).not.toContain('action="/api/inquiries"');
  expect(html).toContain("data-concierge-js-notice");
  expect(html).toMatch(/<fieldset[^>]*disabled/);
});

test("no-JS concierge is inert and public navigation remains functional", async ({
  browser,
}, testInfo) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport:
      testInfo.project.name === "chromium-mobile"
        ? { width: 390, height: 844 }
        : { width: 1440, height: 1000 },
  });
  try {
    const page = await context.newPage();
    let apiPosts = 0;
    page.on("request", (request) => {
      if (request.url().endsWith("/api/inquiries") && request.method() === "POST") apiPosts += 1;
    });
    await page.goto("/concierge");
    const form = page.locator("[data-concierge-form]");
    const notice = page.locator("[data-concierge-js-notice]");
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("JavaScript is required");
    await expect(form.locator("fieldset")).toHaveAttribute("disabled", "");
    await expect(page.locator("#concierge-name")).toBeDisabled();
    await expect(form.locator("[data-concierge-submit]")).toBeDisabled();
    await expect(form).toHaveAttribute("aria-busy", "true");
    expect(await form.getAttribute("action")).toBeNull();
    expect(await form.getAttribute("method")).toBeNull();
    const noticePrecedesControls = await page.evaluate(() => {
      const noticeElement = document.querySelector("[data-concierge-js-notice]");
      const firstControl = document.querySelector("#concierge-name");
      return Boolean(
        noticeElement &&
          firstControl &&
          (noticeElement.compareDocumentPosition(firstControl) &
            Node.DOCUMENT_POSITION_FOLLOWING),
      );
    });
    expect(noticePrecedesControls).toBe(true);
    // A forced pointer attempt still cannot activate a disabled native control.
    await form.locator("[data-concierge-submit]").click({ force: true });
    expect(apiPosts).toBe(0);

    if (testInfo.project.name === "chromium-mobile") {
      await page.locator(mobileMenuSummary).click();
      await page.locator(`${mobileMenuPanel} a[href="/destinations"]`).click();
    } else {
      await page
        .getByRole("navigation", { name: "Primary" })
        .getByRole("link", { name: "Destinations", exact: true })
        .click();
    }
    await page.waitForURL(/\/destinations$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Where to,");
    expect(apiPosts).toBe(0);
  } finally {
    await context.close();
  }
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

test("concurrent HTTP attempts admit exactly ten and reject the rest with retry timing", async ({
  request,
}) => {
  const inquiry = validInquiry();
  const responses = await Promise.all(
    Array.from({ length: 20 }, () =>
      request.post("/api/inquiries", { data: inquiry, headers: identityHeaders() }),
    ),
  );
  expect(responses.filter((response) => response.status() === 201)).toHaveLength(10);
  const rejected = responses.filter((response) => response.status() === 429);
  expect(rejected).toHaveLength(10);
  for (const response of rejected) {
    expect(Number(response.headers()["retry-after"])).toBeGreaterThan(0);
  }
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
