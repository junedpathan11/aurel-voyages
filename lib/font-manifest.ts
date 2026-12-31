/**
 * Self-hosted font provenance and license records for M1.
 * License files contain the original copyright notice and complete OFL 1.1 text.
 */

export interface FontLicenseRecord {
  family: string;
  sourcePackage: string;
  sourcePackageVersion: string;
  copyrightNotice: string;
  licenseName: string;
  licenseUrl: string;
  licenseFile: string;
  files: readonly string[];
  verificationStatus: "implementation-verified";
  approvalStatus: "pending-independent-review";
}

export const fontLicenses: readonly FontLicenseRecord[] = [
  {
    family: "Cormorant Garamond",
    sourcePackage: "@fontsource/cormorant-garamond",
    sourcePackageVersion: "6.0.2",
    copyrightNotice: "Copyright 2015 the Cormorant Project Authors (github.com/CatharsisFonts/Cormorant)",
    licenseName: "SIL Open Font License 1.1",
    licenseUrl: "https://openfontlicense.org/",
    licenseFile: "src/fonts/OFL-Cormorant-Garamond.txt",
    files: [
      "src/fonts/cormorant-garamond-latin-300-normal.woff2",
      "src/fonts/cormorant-garamond-latin-400-normal.woff2",
      "src/fonts/cormorant-garamond-latin-400-italic.woff2",
      "src/fonts/cormorant-garamond-latin-500-normal.woff2",
      "src/fonts/cormorant-garamond-latin-500-italic.woff2",
    ],
    verificationStatus: "implementation-verified",
    approvalStatus: "pending-independent-review",
  },
  {
    family: "Inter",
    sourcePackage: "@fontsource/inter",
    sourcePackageVersion: "6.0.2",
    copyrightNotice: "Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter)",
    licenseName: "SIL Open Font License 1.1",
    licenseUrl: "https://openfontlicense.org/",
    licenseFile: "src/fonts/OFL-Inter.txt",
    files: [
      "src/fonts/inter-latin-400-normal.woff2",
      "src/fonts/inter-latin-500-normal.woff2",
      "src/fonts/inter-latin-600-normal.woff2",
    ],
    verificationStatus: "implementation-verified",
    approvalStatus: "pending-independent-review",
  },
] as const;
