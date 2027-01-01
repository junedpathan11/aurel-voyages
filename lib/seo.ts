import type { Metadata } from "next";

export const LOCAL_SITE_ORIGIN = "http://localhost:3000";
export const SITE_NAME = "Aurel Voyages";
export const DEFAULT_SOCIAL_IMAGE = "/images/amalfi-hero-wide.jpg";
export const DEFAULT_SOCIAL_IMAGE_ALT =
  "Positano's cliffside houses illuminated at blue hour above the Tyrrhenian Sea on the Amalfi Coast";

/**
 * The configured value is an origin, not a content path. No production domain
 * is inferred or invented; local development uses an explicit loopback origin.
 */
export function getSiteOrigin(env: Record<string, string | undefined> = process.env): URL {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  const candidate = configured || LOCAL_SITE_ORIGIN;
  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw new Error("NEXT_PUBLIC_SITE_URL must be a valid absolute site origin.");
  }
  if (
    (parsed.protocol !== "https:" && parsed.protocol !== "http:") ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    (parsed.pathname !== "/" && parsed.pathname !== "")
  ) {
    throw new Error("NEXT_PUBLIC_SITE_URL must contain only an http(s) origin.");
  }
  return new URL(parsed.origin);
}

export function absoluteSiteUrl(
  path: string,
  env: Record<string, string | undefined> = process.env,
): string {
  if (!path.startsWith("/")) throw new Error("Site URLs must use an absolute path.");
  return new URL(path, getSiteOrigin(env)).toString();
}

export interface SocialMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
}

/** Shared canonical, Open Graph and Twitter metadata for public route types. */
export function socialMetadata({
  title,
  description,
  path,
  image = DEFAULT_SOCIAL_IMAGE,
  imageAlt = DEFAULT_SOCIAL_IMAGE_ALT,
}: SocialMetadataInput): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const url = absoluteSiteUrl(path);
  const socialImage = absoluteSiteUrl(image);
  return {
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [{ url: socialImage, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}
