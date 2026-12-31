import { describe, expect, it } from "vitest";
import {
  approvedTextPairings,
  colors,
  contrastRatio,
  layout,
  motion,
  spacing,
  typography,
} from "@/lib/tokens";

describe("design tokens", () => {
  it("meets WCAG AA for every approved text pairing", () => {
    for (const pairing of approvedTextPairings) {
      const ratio = contrastRatio(colors[pairing.foreground], colors[pairing.background]);
      expect(
        ratio,
        `${pairing.foreground} on ${pairing.background} (${pairing.use})`,
      ).toBeGreaterThanOrEqual(pairing.minRatio);
    }
  });

  it("restricts champagne to non-text accents on ivory", () => {
    expect(contrastRatio(colors.champagne, colors.ivory)).toBeLessThan(3);
    expect(approvedTextPairings).not.toContainEqual(
      expect.objectContaining({ foreground: "champagne", background: "ivory" }),
    );
  });

  it("keeps spacing on the 4px grid and typography progressive", () => {
    for (const value of spacing) {
      expect(value % 4).toBe(0);
    }
    expect(typography.displayDesktop.size).toBeGreaterThan(typography.h1Desktop.size);
    expect(typography.h1Desktop.size).toBeGreaterThan(typography.h2Desktop.size);
    expect(typography.displayMobile.size).toBeLessThan(typography.displayDesktop.size);
    expect(typography.label.size).toBeGreaterThanOrEqual(12);
  });

  it("defines responsive header, gutters and restrained motion timings", () => {
    expect(layout.headerDesktop).toBe(80);
    expect(layout.headerMobile).toBe(64);
    expect(layout.gutterMobile).toBe(20);
    expect(layout.radiusControl).toBe(4);
    expect(motion.uiTransitionDuration).toBeLessThanOrEqual(250);
    expect(motion.headlineLineDuration).toBeLessThanOrEqual(1000);
    expect(motion.heroDriftDuration).toBeGreaterThan(0);
    expect(motion.heroDriftDuration).toBeLessThanOrEqual(5000);
    expect(typography.displayMobile.lineHeight).toBeGreaterThanOrEqual(1.05);
    expect(typography.displayDesktop.lineHeight).toBeGreaterThanOrEqual(1);
  });
});
