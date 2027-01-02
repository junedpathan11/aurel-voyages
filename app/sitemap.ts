import type { MetadataRoute } from "next";
import { getDestinationSlugs, getJourneySlugs } from "@/lib/data";
import { absoluteSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinationSlugs, journeySlugs] = await Promise.all([
    getDestinationSlugs(),
    getJourneySlugs(),
  ]);
  const staticPaths = ["/", "/destinations", "/journeys", "/planner", "/concierge"];
  return [
    ...staticPaths.map((path) => ({ url: absoluteSiteUrl(path) })),
    ...destinationSlugs.map((slug) => ({
      url: absoluteSiteUrl(`/destinations/${slug}`),
    })),
    ...journeySlugs.map((slug) => ({
      url: absoluteSiteUrl(`/journeys/${slug}`),
    })),
  ];
}
