import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { fontLicenses } from "@/lib/font-manifest";

describe("self-hosted font license records", () => {
  it("includes every deployed font file and the complete OFL notice", () => {
    expect(fontLicenses).toHaveLength(2);
    for (const record of fontLicenses) {
      for (const file of record.files) expect(existsSync(file)).toBe(true);
      expect(existsSync(record.licenseFile)).toBe(true);
      const license = readFileSync(record.licenseFile, "utf8");
      expect(license).toContain(record.copyrightNotice);
      expect(license).toContain("SIL OPEN FONT LICENSE Version 1.1");
      expect(license).toContain("PERMISSION & CONDITIONS");
      expect(license).toContain("DISCLAIMER");
      expect(record.verificationStatus).toBe("implementation-verified");
      expect(record.approvalStatus).toBe("pending-independent-review");
    }
  });

  it("retains the original Cormorant and Inter copyright notices", () => {
    expect(fontLicenses[0]?.copyrightNotice).toContain("Cormorant Project Authors");
    expect(fontLicenses[1]?.copyrightNotice).toContain("Inter Project Authors");
  });
});
