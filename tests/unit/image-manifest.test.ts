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

  it("records source, creator, license metadata and review limits", () => {
    const attributionDoc = readFileSync("docs/image-attributions.md", "utf8");
    for (const entry of imageCredits) {
      expect(entry.sourceUrl).toMatch(/^https:\/\//);
      expect(entry.creator.length).toBeGreaterThan(2);
      expect(entry.licenseUrl).toMatch(/^https:\/\//);
      expect(entry.licenseReviewedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.modifications.length).toBeGreaterThan(10);
      expect(entry.status).toBe("implementation-verified");
      expect(entry.approvalStatus).toBe("pending-independent-review");
      expect(attributionDoc).toContain(entry.path);
      expect(attributionDoc).toContain(entry.creator);
    }
  });

  it("keeps the six Unsplash candidates pending without asserting permission", () => {
    const candidates = imageCredits.filter(
      (entry) => entry.licenseStatus === "candidate-metadata-pending-independent-review",
    );
    expect(candidates).toHaveLength(6);
    for (const entry of candidates) {
      expect(entry.licenseName).toBe("Unsplash License (free)");
      expect(entry.requiredAttribution).toContain("Pending independent source/license review");
      expect(entry.modificationPermitted).toBeNull();
      expect(entry.approvalStatus).toBe("pending-independent-review");
    }
  });

  it("records the replacement Amalfi portrait and its exact crop lineage", () => {
    const portrait = imageCredits.find((entry) => entry.path === "/images/amalfi-hero-portrait.jpg");
    expect(portrait).toMatchObject({
      sourceUrl: "https://unsplash.com/photos/positano-village-on-amalfi-coast-PkWac9CLWVA",
      creator: "Sebastian Leonhardt",
      modifications:
        "Cropped from 3000×2004 at x=900 (1200×2004), resized to 1000×1670, JPEG quality 82 (mozjpeg).",
      approvalStatus: "pending-independent-review",
    });
    expect(portrait?.verificationMethod).toContain("earlier flagged portrait was replaced");
    expect(portrait?.verificationMethod).toContain("byte-for-byte");
  });

  it("records the Kyoto CC BY-SA source record, credit and derivative conditions", () => {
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
      approvalStatus: "pending-independent-review",
    });
    expect(kyoto?.requiredAttribution).toContain("Basile Morin");
    expect(kyoto?.requiredAttribution).toContain("adapted image distributed under CC BY-SA 4.0");
    expect(kyoto?.verificationMethod).toContain("Wikimedia Commons metadata extract");
    expect(kyoto?.verificationMethod).toContain("0a3e8eb0d1ef35618312e16c7dd7b9c1f282760b");
  });
});
