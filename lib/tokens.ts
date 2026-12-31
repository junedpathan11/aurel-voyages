/**
 * Aurel Voyages — M1 design tokens.
 * Normative source: docs/design-and-motion-spec.md and the revised handoff.
 * Contrast values are calculated against WCAG 2.1 relative luminance.
 */

export const colors = {
  midnight: "#0B222B",
  deepTeal: "#102F3A",
  charcoal: "#1C201F",
  ivory: "#F6F2EA",
  sand: "#EAE3D6",
  muted: "#5B5A54",
  champagne: "#C8AE7D",
  goldText: "#7A6238",
  error: "#8A3B32",
  white: "#FFFFFF",
} as const;

export type ColorToken = keyof typeof colors;

/** Approved foreground/background pairings. Champagne on ivory is decorative only. */
export const approvedTextPairings: ReadonlyArray<{
  foreground: ColorToken;
  background: ColorToken;
  minRatio: number;
  use: string;
}> = [
  { foreground: "ivory", background: "charcoal", minRatio: 4.5, use: "Primary text on ivory surfaces" },
  { foreground: "charcoal", background: "ivory", minRatio: 4.5, use: "Primary buttons on light surfaces" },
  { foreground: "ivory", background: "midnight", minRatio: 4.5, use: "Inverse navigation and hero copy" },
  { foreground: "ivory", background: "deepTeal", minRatio: 4.5, use: "Editorial dark bands" },
  { foreground: "champagne", background: "midnight", minRatio: 4.5, use: "Eyebrow and accent labels on dark" },
  { foreground: "champagne", background: "deepTeal", minRatio: 4.5, use: "Accent labels on teal bands" },
  { foreground: "goldText", background: "ivory", minRatio: 4.5, use: "Gold links and labels on ivory" },
  { foreground: "goldText", background: "sand", minRatio: 4.5, use: "Gold links and labels on sand" },
  { foreground: "muted", background: "ivory", minRatio: 4.5, use: "Secondary copy on ivory" },
  { foreground: "error", background: "ivory", minRatio: 4.5, use: "Inline error text" },
  { foreground: "charcoal", background: "champagne", minRatio: 4.5, use: "Charcoal text on champagne buttons" },
  { foreground: "white", background: "midnight", minRatio: 4.5, use: "High-contrast text on dark" },
];

export const typography = {
  displayDesktop: { size: 88, lineHeight: 0.94, tracking: "-0.02em" },
  displayMobile: { size: 46, lineHeight: 0.98, tracking: "-0.015em" },
  h1Desktop: { size: 64, lineHeight: 1.04 },
  h1Mobile: { size: 38, lineHeight: 1.08 },
  h2Desktop: { size: 44, lineHeight: 1.08 },
  h2Mobile: { size: 32, lineHeight: 1.12 },
  h3Desktop: { size: 26, lineHeight: 1.2 },
  body: { size: 16, lineHeight: 1.6 },
  small: { size: 14, lineHeight: 1.45 },
  label: { size: 12, lineHeight: 1.35 },
} as const;

/** 4px base spacing unit. */
export const spacing = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128] as const;

export const layout = {
  containerMax: 1280,
  gutterDesktop: 64,
  gutterTablet: 32,
  gutterMobile: 20,
  headerDesktop: 80,
  headerMobile: 64,
  radiusControl: 4,
  radiusCard: 12,
  buttonMinHeightDesktop: 48,
  buttonMinHeightMobile: 52,
} as const;

/** Motion timing in milliseconds. All movement is optional under reduced motion. */
export const motion = {
  headlineLineDuration: 900,
  headlineLineStagger: 110,
  heroDriftDuration: 18000,
  cardHoverDuration: 600,
  uiTransitionDuration: 220,
  easing: [0.22, 1, 0.36, 1] as const,
} as const;

function relativeLuminance(hex: string): number {
  const channels = hex
    .replace("#", "")
    .match(/.{2}/g)
    ?.map((pair) => parseInt(pair, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));

  if (!channels || channels.length !== 3) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
