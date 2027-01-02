/**
 * Pure journey display helpers (no server-only imports), so client-safe
 * components and component tests can use them.
 */
export interface JourneyLabelSource {
  durationDays: number;
  nights: number;
  style: string;
  featured: boolean;
  featuredMetadata: string | null;
}

/**
 * Canonical journey metadata line. The featured journey always uses its
 * stored exact metadata string ("7 days · 6 nights · Private villa · Small
 * group"); every other journey derives "N days · M nights · Style".
 */
export function journeyMetadataLabel(journey: JourneyLabelSource): string {
  if (journey.featured && journey.featuredMetadata) {
    return journey.featuredMetadata;
  }
  return `${journey.durationDays} days · ${journey.nights} nights · ${journey.style}`;
}

