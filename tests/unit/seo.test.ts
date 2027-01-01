import { describe, expect, it } from "vitest";
import { absoluteSiteUrl, getSiteOrigin, socialMetadata } from "@/lib/seo";

describe("site origin and social metadata", () => {
  it("uses an explicitly configured origin and the local fallback", () => {
    const productionEnv = { NEXT_PUBLIC_SITE_URL: "https://example.com" };
    expect(getSiteOrigin(productionEnv).origin).toBe("https://example.com");
    expect(getSiteOrigin({}).origin).toBe("http://localhost:3000");
    expect(absoluteSiteUrl("/destinations/kyoto", productionEnv)).toBe(
      "https://example.com/destinations/kyoto",
    );
  });

  it("rejects paths, credentials, query strings and non-http origins", () => {
    for (const value of [
      "https://example.com/base",
      "https://user:pass@example.com",
      "https://example.com/?x=1",
      "ftp://example.com",
      "not a url",
    ]) {
      expect(() => getSiteOrigin({ NEXT_PUBLIC_SITE_URL: value })).toThrow();
    }
  });

  it("builds absolute canonical, Open Graph and Twitter metadata", () => {
    const metadata = socialMetadata({
      title: "Kyoto — Aurel Voyages",
      description: "A considered Kyoto journey.",
      path: "/destinations/kyoto",
      image: "/images/kyoto-pagoda.jpg",
      imageAlt: "Yasaka Pagoda",
    });
    expect(metadata.alternates?.canonical).toBe("http://localhost:3000/destinations/kyoto");
    expect(metadata.openGraph).toMatchObject({
      url: "http://localhost:3000/destinations/kyoto",
      images: [{ url: "http://localhost:3000/images/kyoto-pagoda.jpg", alt: "Yasaka Pagoda" }],
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      images: ["http://localhost:3000/images/kyoto-pagoda.jpg"],
    });
  });
});
