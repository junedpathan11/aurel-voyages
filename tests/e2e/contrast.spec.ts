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
      "[data-destination-card] .absolute.inset-x-0.bottom-0 { visibility: hidden !important; }",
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
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  foreground: RGB;
  alpha: number;
  threshold: number;
};

/**
 * Parse a rendered CSS color into an sRGB triple plus alpha. Tailwind v4
 * serializes opacity-modified utilities as oklab(); the only oklab text
 * colors over detail heroes are ivory at reduced alpha (lightness ~0.96),
 * so lightness separates them from any dark foreground.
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
      rgb: Number(oklab[1]) > 0.9 ? ivory : ([10, 26, 24] as RGB),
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

test("detail hero scrims preserve AA contrast on every canonical detail page", async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ reducedMotion: "reduce" });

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

    // Wordmark, primary links, breadcrumbs, heading, eyebrow, lead and
    // metadata — every text run rendered over the detail photograph.
    const rawRegions = await section.evaluate((element) => {
      const frameRect = element.getBoundingClientRect();
      const pick = (selector: string) =>
        Array.from(element.querySelectorAll<HTMLElement>(selector)).map((el) => {
          const rect = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          return {
            label: el.tagName.toLowerCase(),
            x: rect.left - frameRect.left,
            y: rect.top - frameRect.top,
            width: rect.width,
            height: rect.height,
            color: style.color,
            fontSize: parseFloat(style.fontSize),
          };
        }).filter((region) => region.width > 4 && region.height > 4);
      const wordmark = pick('a[aria-label="Aurel Voyages — home"]').slice(0, 1);
      const primary = pick('nav[aria-label="Primary"] a').slice(0, 2);
      const crumbs = pick('nav[aria-label="Breadcrumb"] li');
      const heading = pick("h1").slice(0, 1);
      const paragraphs = pick("p");
      return [...wordmark, ...primary, ...crumbs, ...heading, ...paragraphs];
    });
    expect(rawRegions.length, `${route} measurable hero text regions`).toBeGreaterThanOrEqual(6);

    const regions: RenderedRegion[] = rawRegions.map((region) => {
      const { rgb, alpha } = parseRenderedColor(region.color);
      return {
        label: region.label,
        x: region.x,
        y: region.y,
        width: region.width,
        height: region.height,
        foreground: rgb,
        alpha,
        threshold: region.fontSize >= 24 ? 3.0 : 4.5,
      };
    });

    // Hide the text only; photograph and scrims remain for measurement.
    await page.addStyleTag({
      content:
        'section[aria-label="Introduction"] h1, section[aria-label="Introduction"] p, section[aria-label="Introduction"] nav, section[aria-label="Introduction"] header a { visibility: hidden !important; }',
    });
    const screenshot = await section.screenshot();
    const { data, info } = await sharp(screenshot).raw().toBuffer({ resolveWithObject: true });

    for (const region of regions) {
      const contrast = minimumRenderedContrast(data, info, frameBox, region);
      expect(
        contrast,
        `${route} ${region.label} at ${region.threshold}:1 over the rendered detail hero`,
      ).toBeGreaterThanOrEqual(region.threshold);
    }
  }
});
