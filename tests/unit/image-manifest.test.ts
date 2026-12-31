import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { imageCredits } from "@/lib/image-manifest";
import { destinations, heroAsset } from "@/lib/content";

describe("deployed image provenance manifest", () => {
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

  it("records source, creator, license metadata and independent review limits", () => {
    const attributionDoc = readFileSync("docs/image-attributions.md", "utf8");
    for (const entry of imageCredits) {
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.creator.length).toBeGreaterThan(2);
      expect(entry.licenseUrl).toMatch(/^https:\/\//);
      expect(entry.licenseReviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.modifications.length).toBeGreaterThan(10);
      expect(entry.status).toBe("implementation-verified");
      expect(entry.approvalStatus).toBe("independent-review-approved");
      expect(entry.reviewer).toContain("Independent reviewer");
      expect(entry.requiredAttribution).not.toMatch(/pending/i);
      expect(entry.verificationMethod).toBeDefined();
      expect(attributionDoc).toContain(entry.path);
      expect(attributionDoc).toContain(entry.creator);
    }
    expect(attributionDoc).toContain("not byte-for-byte upstream download verification");
  });

  it("records reviewer approval for all seven JPEGs without pending candidate labels", () => {
    expect(imageCredits).toHaveLength(7);
    const unsplash = imageCredits.filter((entry) => entry.licenseName === "Unsplash License (free)");
    expect(unsplash).toHaveLength(6);
    for (const entry of imageCredits) {
      expect(entry.approvalStatus).toBe("independent-review-approved");
      expect(entry.reviewer).not.toMatch(/pending/i);
      expect(entry.requiredAttribution).not.toMatch(/pending/i);
    }
    for (const entry of unsplash) {
      expect(entry.licenseStatus).toBe("unsplash-license-source-review-approved");
      expect(entry.requiredAttribution).toContain("Voluntary credit");
      expect(entry.modificationPermitted).toBe(true);
    }
  });

  it("records the replacement Amalfi portrait and its exact local crop lineage", () => {
    const portrait = imageCredits.find((entry) => entry.path === "/images/amalfi-hero-portrait.jpg");
    expect(portrait).toMatchObject({
      sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
      creator: "Sebastian Leonhardt",
      modifications:
        "Cropped from 3000×2004 at x=900 (1200×2004), resized to 1000×1670, JPEG quality 82 (mozjpeg).",
      approvalStatus: "independent-review-approved",
    });
    expect(portrait?.verificationMethod).toContain("earlier flagged portrait was replaced");
    expect(portrait?.verificationMethod).toContain("local derivative lineage only");
    expect(portrait?.verificationMethod).not.toContain("upstream download verification is claimed");
  });

  it("preserves the Kyoto CC BY-SA credit, change notice and derivative conditions", () => {
    const kyoto = imageCredits.find((entry) => entry.path === "/images/kyoto-pagoda.jpg");
    expect(kyoto).toMatchObject({
      sourceUrl:
        "https://commons.wikimedia.org/wiki/File:Yasaka-dori_early_morning_with_street_lanterns_and_the_Tower_of_Yasaka_(Hokan-ji_Temple),_Kyoto,_Japan.jpg",
      creator: "Basile Morin",
      licenseName: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
      licenseStatus: "cc-by-sa-4.0-source-record-verified",
      modificationPermitted: true,
      location: "Yasaka-dōri, Higashiyama-ku, Kyoto, Japan",
      status: "implementation-verified",
      approvalStatus: "independent-review-approved",
    });
    expect(kyoto?.requiredAttribution).toContain("Basile Morin");
    expect(kyoto?.requiredAttribution).toContain("Cropped, resized and converted");
    expect(kyoto?.requiredAttribution).toContain("adapted image distributed under CC BY-SA 4.0");
    expect(kyoto?.verificationMethod).toContain("Independent reviewer");
    expect(kyoto?.verificationMethod).toContain("Wikimedia metadata extract");
    expect(kyoto?.verificationMethod).toContain("0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b");
    expect(kyoto?.verificationMethod).toContain("not byte-for-byte upstream download verification");
  });
});
