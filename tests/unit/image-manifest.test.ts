import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { imageCredits } from "@/lib/image-manifest";
import { destinations, heroAsset } from "@/lib/content";

describe("deployed image licensing manifest", () => {
  const deployed = readdirSync("public/images")
    .map((file) => `/images/${file}`)
    .sort();
  const documented = imageCredits.map((entry) => entry.path).sort();

  it("covers every deployed image exactly once", () => {
    expect(documented).toEqual(deployed);
    expect(new Set(documented).size).toBe(documented.length);
  });

  it("covers every image referenced by canonical content", () => {
    const referenced = new Set<string>([heroAsset.wide, heroAsset.portrait]);
    for (const destination of destinations) {
      referenced.add(destination.image);
      if (destination.secondaryImage) referenced.add(destination.secondaryImage);
    }
    for (const path of referenced) {
      expect(documented, `${path} missing from manifest`).toContain(path);
    }
  });

  it("records source, creator, license, review date and permitted modifications", () => {
    const attributionDoc = readFileSync("docs/image-attributions.md", "utf8");
    for (const entry of imageCredits) {
      expect(entry.sourceUrl).toMatch(/^https:\/\/unsplash\.com\/photos\//);
      expect(entry.creator.length).toBeGreaterThan(2);
      expect(entry.licenseName).toBe("Unsplash License (free)");
      expect(entry.licenseUrl).toBe("https://unsplash.com/license");
      expect(entry.licenseReviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.modifications.length).toBeGreaterThan(10);
      expect(entry.modificationPermitted).toBe(true);
      expect(entry.status).toBe("approved");
      expect(attributionDoc).toContain(entry.path);
      expect(attributionDoc).toContain(entry.creator);
    }
  });

  it("uses only free Unsplash photographs, not Unsplash+ or AI concept mockups", () => {
    for (const entry of imageCredits) {
      expect(entry.sourceUrl).not.toMatch(/plus\.unsplash\.com/);
      expect(entry.licenseName).not.toMatch(/Unsplash\+|AI-generated/);
    }
  });
});
