import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import type { GalleryImage, JourneyStyle, Region } from "@/lib/content";
import {
  parseEditorialHighlights,
  parseIllustrativeStays,
  parseJourneyCharacteristics,
  parseTravelSeasons,
  type EditorialHighlight,
  type IllustrativeStay,
  type JourneyCharacteristic,
  type TravelSeason,
} from "@/lib/editorial";

/**
 * Server-only Prisma data access for public pages (M2).
 *
 * - This module is the ONLY runtime content source: pages and server
 *   components read PostgreSQL here. The canonical records in
 *   `lib/content.ts` are seed input for `prisma/seed.ts` only.
 * - There is deliberately no fallback: if DATABASE_URL is missing or the
 *   database is unreachable, queries throw instead of serving mock content.
 *   What the visitor sees then depends on ISR cache state (pages use
 *   `revalidate = 3600`): an uncached render surfaces the error boundary,
 *   while a failed revalidation of an already-cached page serves the stale
 *   cached page until a later revalidation succeeds. See README,
 *   "Build-time and ISR database behaviour".
 * - Journey counts are derived from the Journey relation (`_count`), never
 *   stored on Destination rows.
 */

export interface DestinationSummary {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  tagline: string;
  image: string;
  imageAlt: string;
  journeyCount: number;
}

export interface JourneySummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  durationDays: number;
  nights: number;
  style: JourneyStyle;
  featured: boolean;
  featuredMetadata: string | null;
  image: string;
  imageAlt: string;
}

export interface DestinationDetail extends DestinationSummary {
  description: string;
  secondaryImage: string | null;
  secondaryImageAlt: string | null;
  travelSeasons: TravelSeason[];
  highlights: EditorialHighlight[];
  signatureExperiences: EditorialHighlight[];
  journeys: JourneySummary[];
}

/** Journey card data for the `/journeys` collection, with its destination. */
export interface JourneyCollectionItem extends JourneySummary {
  destinationName: string;
  destinationSlug: string;
  destinationCountry: string;
  destinationRegion: Region;
}

/**
 * Discovery filter vocabulary and destination→style relationships derived
 * directly from database rows. No client-side runtime content constants.
 */
export interface DiscoveryCatalog {
  destinations: DestinationSummary[];
  regions: Region[];
  styles: JourneyStyle[];
  stylesByDestination: Record<string, JourneyStyle[]>;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  description: string;
  image: string | null;
  imageAlt: string | null;
}

export interface JourneyDetail extends JourneySummary {
  overview: string;
  galleryImages: GalleryImage[];
  characteristics: JourneyCharacteristic[];
  illustrativeStays: IllustrativeStay[];
  itinerary: ItineraryDay[];
  destination: DestinationSummary;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Public pages read from PostgreSQL via Prisma; copy .env.example to .env and configure DATABASE_URL (see README).",
    );
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export const prisma: PrismaClient = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

const destinationSummaryInclude = {
  _count: { select: { journeys: true } },
} as const;

type DestinationRow = {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: Region;
  tagline: string;
  image: string;
  imageAlt: string;
  _count: { journeys: number };
};

function toDestinationSummary(row: DestinationRow): DestinationSummary {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    country: row.country,
    region: row.region,
    tagline: row.tagline,
    image: row.image,
    imageAlt: row.imageAlt,
    journeyCount: row._count.journeys,
  };
}

type JourneyRow = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  durationDays: number;
  nights: number;
  style: JourneyStyle;
  featured: boolean;
  featuredMetadata: string | null;
  image: string;
  imageAlt: string;
};

function toJourneySummary(row: JourneyRow): JourneySummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    durationDays: row.durationDays,
    nights: row.nights,
    style: row.style,
    featured: row.featured,
    featuredMetadata: row.featuredMetadata,
    image: row.image,
    imageAlt: row.imageAlt,
  };
}

export { journeyMetadataLabel } from "@/lib/journey-labels";

export async function getDestinations(): Promise<DestinationSummary[]> {
  const rows = await prisma.destination.findMany({
    include: destinationSummaryInclude,
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
  return rows.map(toDestinationSummary);
}

/**
 * Server-only discovery catalog. Region options come from Destination rows in
 * canonical sort order; Style options and the per-destination style map come
 * from the actual Journey→Destination relationships, so a filter can never
 * advertise a style that no database-backed journey provides.
 */
export async function getDiscoveryCatalog(): Promise<DiscoveryCatalog> {
  const [destinations, journeyLinks] = await Promise.all([
    getDestinations(),
    prisma.journey.findMany({
      select: { destinationId: true, style: true },
      orderBy: [{ destination: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    }),
  ]);

  const regions = Array.from(new Set(destinations.map((destination) => destination.region)));
  const styles = Array.from(new Set(journeyLinks.map((link) => link.style)));
  const stylesByDestination: Record<string, JourneyStyle[]> = {};
  for (const destination of destinations) {
    stylesByDestination[destination.id] = [];
  }
  for (const link of journeyLinks) {
    const list = stylesByDestination[link.destinationId];
    if (list && !list.includes(link.style)) list.push(link.style);
  }

  return { destinations, regions, styles, stylesByDestination };
}

export async function getDestinationBySlug(slug: string): Promise<DestinationDetail | null> {
  const row = await prisma.destination.findUnique({
    where: { slug },
    include: {
      ...destinationSummaryInclude,
      journeys: { orderBy: [{ sortOrder: "asc" }, { title: "asc" }] },
    },
  });
  if (!row) return null;
  return {
    ...toDestinationSummary(row),
    description: row.description,
    secondaryImage: row.secondaryImage,
    secondaryImageAlt: row.secondaryImageAlt,
    travelSeasons: parseTravelSeasons(row.travelSeasons),
    highlights: parseEditorialHighlights(row.highlights),
    signatureExperiences: parseEditorialHighlights(row.signatureExperiences),
    journeys: row.journeys.map(toJourneySummary),
  };
}

export async function getDestinationSlugs(): Promise<string[]> {
  const rows = await prisma.destination.findMany({
    select: { slug: true },
    orderBy: [{ sortOrder: "asc" }],
  });
  return rows.map((row) => row.slug);
}

export async function getFeaturedJourney(): Promise<JourneySummary> {
  const row = await prisma.journey.findFirst({
    where: { featured: true },
    orderBy: [{ sortOrder: "asc" }],
  });
  if (!row) {
    throw new Error("Canonical featured journey is missing from the database; run the seed.");
  }
  return toJourneySummary(row);
}

/**
 * Every canonical journey in sort order, with its destination. Used only by
 * the `/journeys` collection; filtering is deliberately absent in M4.5A.
 */
export async function getJourneys(): Promise<JourneyCollectionItem[]> {
  const rows = await prisma.journey.findMany({
    include: { destination: { select: { name: true, slug: true, country: true, region: true } } },
    orderBy: [{ sortOrder: "asc" }],
  });
  return rows.map((row) => ({
    ...toJourneySummary(row),
    destinationName: row.destination.name,
    destinationSlug: row.destination.slug,
    destinationCountry: row.destination.country,
    destinationRegion: row.destination.region,
  }));
}

export async function getJourneySlugs(): Promise<string[]> {
  const rows = await prisma.journey.findMany({
    select: { slug: true },
    orderBy: [{ sortOrder: "asc" }],
  });
  return rows.map((row) => row.slug);
}

function toGalleryImages(value: unknown): GalleryImage[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (
      item !== null &&
      typeof item === "object" &&
      "src" in item &&
      "alt" in item &&
      "caption" in item &&
      typeof item.src === "string" &&
      typeof item.alt === "string" &&
      typeof item.caption === "string"
    ) {
      return [{ src: item.src, alt: item.alt, caption: item.caption }];
    }
    return [];
  });
}

export async function getJourneyBySlug(slug: string): Promise<JourneyDetail | null> {
  const row = await prisma.journey.findUnique({
    where: { slug },
    include: {
      destination: { include: destinationSummaryInclude },
      itineraryItems: { orderBy: { dayNumber: "asc" } },
    },
  });
  if (!row) return null;
  const summary = toJourneySummary(row);
  return {
    ...summary,
    overview: row.overview,
    galleryImages: toGalleryImages(row.galleryImages),
    characteristics: parseJourneyCharacteristics(row.characteristics),
    illustrativeStays: parseIllustrativeStays(row.illustrativeStays),
    itinerary: row.itineraryItems.map((item) => ({
      dayNumber: item.dayNumber,
      title: item.title,
      description: item.description,
      image: item.image,
      imageAlt: item.imageAlt,
    })),
    destination: toDestinationSummary(row.destination),
  };
}
