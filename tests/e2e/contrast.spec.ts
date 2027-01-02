import { expect, test } from "@playwright/test";
import sharp from "sharp";

type RGB = [number, number, number];
type RawInfo = { width: number; height: number; channels: number };
type TextRegion = {
  kind: "label" | "metadata";
  x: number;
  y: number;
  width: number;
  height: number;
};

const champagne: RGB = [200, 174, 125];
const ivory: RGB = [246, 242, 234];
const metadataOpacity = 0.8;

function relativeLuminance(color: RGB): number {
  const [red, green, blue] = color.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
}

function contrastRatio(foreground: RGB, background: RGB): number {
  const foregroundLuminance = relativeLuminance(foreground);
  const backgroundLuminance = relativeLuminance(background);
  return (
    (Math.max(foregroundLuminance, backgroundLuminance) + 0.05) /
    (Math.min(foregroundLuminance, backgroundLuminance) + 0.05)
  );
}

/** Measure the weakest full-glyph background behind a small text region. */
function minimumRegionContrast(
  data: Buffer,
  info: RawInfo,
  frame: { width: number; height: number },
  region: TextRegion,
): number {
  const scaleX = info.width / frame.width;
  const scaleY = info.height / frame.height;
  const left = Math.max(0, Math.floor(region.x * scaleX));
  const right = Math.min(info.width, Math.ceil((region.x + region.width) * scaleX));
  const top = Math.max(0, Math.floor(region.y * scaleY));
  const bottom = Math.min(info.height, Math.ceil((region.y + region.height) * scaleY));
  let minimum = Number.POSITIVE_INFINITY;

  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const offset = (y * info.width + x) * info.channels;
      const background: RGB = [
        data[offset] ?? 0,
        data[offset + 1] ?? 0,
        data[offset + 2] ?? 0,
      ];
      // text-ivory/80 is composited over the actual photographed/scrimmed
      // background, so use its effective foreground rather than a flat token.
      const foreground: RGB =
        region.kind === "label"
          ? champagne
          : (background.map((channel, index) =>
              Math.round(channel * (1 - metadataOpacity) + (ivory[index] ?? 0) * metadataOpacity),
            ) as RGB);
      minimum = Math.min(minimum, contrastRatio(foreground, background));
    }
  }
  return minimum;
}

test("photography scrims preserve small-text contrast", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  // Hide only the text in the test browser. The image and gradient remain,
  // allowing the background beneath every small-text region to be measured.
  await page.addStyleTag({
    content:
      // Hide only the text, so the solid text panel remains the measured
      // background beneath every label (M4.5A destination-card panel).
      "[data-destination-card] .absolute.inset-x-0.bottom-0 p, [data-destination-card] .absolute.inset-x-0.bottom-0 h2, [data-destination-card] .absolute.inset-x-0.bottom-0 h3 { visibility: hidden !important; }",
  });

  for (const id of ["kyoto", "rajasthan", "amalfi-coast", "cape-town"]) {
    const card = page.locator(`[data-destination-card="${id}"]`);
    await card.scrollIntoViewIfNeeded();
    const image = card.locator("img").first();
    await expect
      .poll(() =>
        image.evaluate((element) => {
          const img = element as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);

    const frame = card.locator("div.relative.overflow-hidden").first();
    const frameBox = await frame.boundingBox();
    if (!frameBox) throw new Error(`Missing destination frame for ${id}`);
    const regions = await frame.evaluate((element) => {
      const frameRect = element.getBoundingClientRect();
      return Array.from(element.querySelectorAll<HTMLElement>("p.eyebrow, p.mt-3")).map(
        (region) => {
          const rect = region.getBoundingClientRect();
          return {
            kind: region.classList.contains("eyebrow") ? ("label" as const) : ("metadata" as const),
            x: rect.left - frameRect.left,
            y: rect.top - frameRect.top,
            width: rect.width,
            height: rect.height,
          };
        },
      );
    });
    expect(regions).toHaveLength(2);

    const screenshot = await frame.screenshot();
    const { data, info } = await sharp(screenshot).raw().toBuffer({ resolveWithObject: true });
    for (const region of regions) {
      const contrast = minimumRegionContrast(data, info, frameBox, region);
      expect(
        contrast,
        `${id} ${region.kind} contrast over the rendered photography/scrim`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});

type RenderedRegion = {
  kind: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  foreground: RGB;
  alpha: number;
  threshold: number;
};

interface RawRegion {
  kind: string;
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  backgroundColor: string;
  fontSize: number;
}

/** Convert an oklab triple to gamma-encoded sRGB (CSS Color 4 algorithm). */
function oklabToRgb(lightness: number, a: number, b: number): RGB {
  const l = lightness + 0.3963377774 * a + 0.2158037573 * b;
  const m = lightness - 0.1055613458 * a - 0.0638541728 * b;
  const s = lightness - 0.0894841775 * a - 1.2914855480 * b;
  const linear = [
    4.0767416621 * l ** 3 - 3.3077115913 * m ** 3 + 0.2309699292 * s ** 3,
    -1.2684380046 * l ** 3 + 2.6097574011 * m ** 3 - 0.3413193965 * s ** 3,
    -0.0041960863 * l ** 3 - 0.7034186147 * m ** 3 + 1.7076147010 * s ** 3,
  ];
  return linear.map((channel) => {
    const gamma = channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, gamma)) * 255);
  }) as RGB;
}

/**
 * Parse an element's ACTUAL rendered foreground color (its own computed
 * `color`, or its computed `backgroundColor` for the currentColor icon
 * bars) into an sRGB triple plus alpha. Tailwind v4 serializes
 * opacity-modified utilities as oklab(); those are converted with the
 * CSS Color 4 oklab→sRGB algorithm rather than approximated from tokens
 * or inherited ancestors.
 */
function parseRenderedColor(css: string): { rgb: RGB; alpha: number } {
  const rgb = css.match(
    /^rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:(?:\s*\/\s*|,\s*)([\d.]+))?\)$/,
  );
  if (rgb) {
    return {
      rgb: [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])],
      alpha: rgb[4] === undefined ? 1 : Number(rgb[4]),
    };
  }
  const oklab = css.match(
    /^oklab\(([\d.]+)[\s,]+([\d.-]+)[\s,]+([\d.-]+)(?:\s*\/\s*([\d.]+))?\)$/,
  );
  if (oklab) {
    return {
      rgb: oklabToRgb(Number(oklab[1]), Number(oklab[2]), Number(oklab[3])),
      alpha: oklab[4] === undefined ? 1 : Number(oklab[4]),
    };
  }
  throw new Error(`Unrecognized rendered color: ${css}`);
}

/** Weakest full-box contrast of alpha-composited text over photographed pixels. */
function minimumRenderedContrast(
  data: Buffer,
  info: RawInfo,
  frame: { width: number; height: number },
  region: RenderedRegion,
): number {
  const scaleX = info.width / frame.width;
  const scaleY = info.height / frame.height;
  const left = Math.max(0, Math.floor(region.x * scaleX));
  const right = Math.min(info.width, Math.ceil((region.x + region.width) * scaleX));
  const top = Math.max(0, Math.floor(region.y * scaleY));
  const bottom = Math.min(info.height, Math.ceil((region.y + region.height) * scaleY));
  let minimum = Number.POSITIVE_INFINITY;

  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const offset = (y * info.width + x) * info.channels;
      const background: RGB = [
        data[offset] ?? 0,
        data[offset + 1] ?? 0,
        data[offset + 2] ?? 0,
      ];
      const foreground = background.map((channel, index) =>
        Math.round(channel * (1 - region.alpha) + (region.foreground[index] ?? 0) * region.alpha),
      ) as RGB;
      minimum = Math.min(minimum, contrastRatio(foreground, background));
    }
  }
  return minimum;
}

const detailRoutes = [
  "/destinations/kyoto",
  "/destinations/rajasthan",
  "/destinations/amalfi-coast",
  "/destinations/cape-town",
  "/journeys/kyoto-in-stillness",
  "/journeys/kyoto-and-the-kansai-coast",
  "/journeys/rajasthan-in-color",
  "/journeys/amalfi-at-your-own-pace",
  "/journeys/amalfi-slow-days",
  "/journeys/cape-town-and-the-winelands",
];

test("detail hero scrims preserve AA contrast on every canonical detail page", async (
  { page },
  testInfo,
) => {
  test.setTimeout(240_000);
  expect(detailRoutes, "all ten canonical detail routes").toHaveLength(10);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const isDesktop = testInfo.project.name === "chromium-desktop";

  for (const route of detailRoutes) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);

    const section = page.locator('section[aria-label="Introduction"]').first();
    await expect
      .poll(() =>
        section.locator("img").first().evaluate((element) => {
          const img = element as HTMLImageElement;
          return img.complete && img.naturalWidth > 0;
        }),
      )
      .toBe(true);

    const frameBox = await section.boundingBox();
    if (!frameBox) throw new Error(`Missing detail hero frame for ${route}`);

    // Every text run rendered over the detail photograph, measured with
    // its OWN computed foreground (never an inherited ancestor color):
    // wordmark, each primary link, each breadcrumb link / current-page
    // label / separator, heading, hero paragraphs, and — where visible —
    // the mobile navigation icon bars (currentColor backgrounds).
    const rawRegions: RawRegion[] = await section.evaluate((element) => {
      const frameRect = element.getBoundingClientRect();
      const toRegion = (el: Element, kind: string, colorOverride?: string) => {
        const rect = el.getBoundingClientRect();
        const style = getComputedStyle(el);
        return {
          kind,
          text: (el.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 32),
          x: rect.left - frameRect.left,
          y: rect.top - frameRect.top,
          width: rect.width,
          height: rect.height,
          // The mobile icon bars paint with bg-current, so their rendered
          // foreground is the bar's computed backgroundColor, not the
          // (transparent) wrapper's.
          color: colorOverride ?? style.color,
          backgroundColor: colorOverride ?? style.backgroundColor,
          fontSize: parseFloat(style.fontSize),
        };
      };
      const all = (selector: string) => Array.from(element.querySelectorAll(selector));
      const visible = (regions: ReturnType<typeof toRegion>[]) =>
        regions.filter((region) => region.width > 4 && region.height > 2);

      const summary = element.querySelector('summary[aria-label="Navigation menu"]');
      const iconWrapper = summary?.querySelector(":scope > span") ?? null;
      const iconBar = iconWrapper?.firstElementChild ?? null;

      return visible([
        ...all('a[aria-label="Aurel Voyages — home"]').map((el) => toRegion(el, "wordmark")),
        ...all('header nav[aria-label="Primary"] a').map((el) => toRegion(el, "primary-link")),
        ...all('nav[aria-label="Breadcrumb"] a').map((el) => toRegion(el, "breadcrumb-link")),
        ...all('nav[aria-label="Breadcrumb"] [aria-current="page"]').map((el) =>
          toRegion(el, "breadcrumb-current"),
        ),
        ...all('nav[aria-label="Breadcrumb"] span[aria-hidden="true"]').map((el) =>
          toRegion(el, "breadcrumb-separator"),
        ),
        ...all("h1").map((el) => toRegion(el, "heading")),
        ...all("p")
          .filter((el) => !el.closest("header"))
          .map((el) => toRegion(el, "hero-text")),
        ...(iconWrapper && iconBar
          ? [toRegion(iconWrapper, "mobile-nav-icon", getComputedStyle(iconBar).backgroundColor)]
          : []),
      ]);
    });

    // Explicit coverage: the assertions below fail loudly if selectors
    // silently stop matching part of the hero (no vacuous passes).
    const byKind = (kind: string) => rawRegions.filter((region) => region.kind === kind);
    expect(byKind("wordmark"), `${route} wordmark region`).toHaveLength(1);
    expect(byKind("heading"), `${route} heading region`).toHaveLength(1);
    expect(byKind("breadcrumb-link").length, `${route} breadcrumb links`).toBeGreaterThanOrEqual(1);
    expect(byKind("breadcrumb-current"), `${route} breadcrumb current label`).toHaveLength(1);
    expect(byKind("breadcrumb-separator").length, `${route} breadcrumb separators`).toBeGreaterThanOrEqual(1);
    expect(byKind("hero-text").length, `${route} hero paragraphs`).toBeGreaterThanOrEqual(2);

    if (isDesktop) {
      // All four desktop primary links (Journeys added in M4.5A), by label,
      // measured individually.
      expect(
        byKind("primary-link").map((region) => region.text),
        `${route} desktop primary link coverage`,
      ).toEqual(["Destinations", "Journeys", "Planner", "Concierge"]);
      expect(byKind("mobile-nav-icon"), `${route} mobile icon hidden on desktop`).toHaveLength(0);
    } else {
      // Mobile project: desktop nav is not rendered; the visible mobile
      // navigation icon must be present and is measured below.
      expect(byKind("primary-link"), `${route} desktop nav hidden on mobile`).toHaveLength(0);
      expect(byKind("mobile-nav-icon"), `${route} mobile navigation icon`).toHaveLength(1);
    }

    const regions: RenderedRegion[] = rawRegions.map((region) => {
      const css = region.color;
      const { rgb, alpha } = parseRenderedColor(css);
      return {
        kind: region.kind,
        text: region.text,
        x: region.x,
        y: region.y,
        width: region.width,
        height: region.height,
        foreground: rgb,
        alpha,
        // WCAG: 4.5:1 normal text, 3:1 large text and non-text UI/graphical
        // objects (the navigation icon bars).
        threshold:
          region.kind === "mobile-nav-icon" || region.fontSize >= 24 ? 3.0 : 4.5,
      };
    });

    // Hide the text and icon only; photograph and scrims remain.
    await page.addStyleTag({
      content:
        'section[aria-label="Introduction"] h1, section[aria-label="Introduction"] p, section[aria-label="Introduction"] nav, section[aria-label="Introduction"] header a, section[aria-label="Introduction"] header summary { visibility: hidden !important; }',
    });
    const screenshot = await section.screenshot();
    const { data, info } = await sharp(screenshot).raw().toBuffer({ resolveWithObject: true });

    for (const region of regions) {
      const contrast = minimumRenderedContrast(data, info, frameBox, region);
      expect(
        contrast,
        `${route} ${region.kind} "${region.text}" at ${region.threshold}:1 over the rendered detail hero`,
      ).toBeGreaterThanOrEqual(region.threshold);
    }
  }
});
