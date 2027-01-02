import { createHmac } from "node:crypto";
import { isIP } from "node:net";

/** Normative M4 fixed-window policy. Do not change these production defaults. */
export const INQUIRY_RATE_LIMIT_MAX_ATTEMPTS = 10;
export const INQUIRY_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const INQUIRY_RATE_LIMIT_CLEANUP_AFTER_MS = 24 * 60 * 60 * 1000;
export const LOCAL_CLIENT_ID_HEADER = "x-aurel-test-client-id";
export type RateLimitEnvironment = Record<string, string | undefined>;

export class RateLimitConfigurationError extends Error {
  constructor() {
    super("Rate limiting is not configured.");
    this.name = "RateLimitConfigurationError";
  }
}

export class TrustedIdentityError extends Error {
  constructor() {
    super("A trusted client identity is unavailable.");
    this.name = "TrustedIdentityError";
  }
}

export class RateLimitStoreError extends Error {
  constructor() {
    super("The rate-limit store is temporarily unavailable.");
    this.name = "RateLimitStoreError";
  }
}

export interface FixedWindow {
  start: Date;
  end: Date;
}

/** Fixed windows are aligned to the Unix epoch and are half-open [start, end). */
export function getInquiryFixedWindow(now: Date): FixedWindow {
  if (!Number.isFinite(now.getTime())) throw new RateLimitConfigurationError();
  const startMs = Math.floor(now.getTime() / INQUIRY_RATE_LIMIT_WINDOW_MS) * INQUIRY_RATE_LIMIT_WINDOW_MS;
  return {
    start: new Date(startMs),
    end: new Date(startMs + INQUIRY_RATE_LIMIT_WINDOW_MS),
  };
}

function parseIpv4(value: string): number[] | null {
  if (isIP(value) !== 4) return null;
  const parts = value.split(".").map(Number);
  return parts.length === 4 && parts.every((part) => Number.isInteger(part) && part >= 0 && part <= 255)
    ? parts
    : null;
}

/** Parse an already validated IPv6 address into eight 16-bit groups. */
function parseIpv6Groups(value: string): number[] | null {
  let input = value.toLowerCase();
  const lastColon = input.lastIndexOf(":");
  const possibleIpv4 = input.slice(lastColon + 1);
  if (possibleIpv4.includes(".")) {
    const ipv4 = parseIpv4(possibleIpv4);
    if (!ipv4) return null;
    const high = ((ipv4[0] ?? 0) << 8) | (ipv4[1] ?? 0);
    const low = ((ipv4[2] ?? 0) << 8) | (ipv4[3] ?? 0);
    input = `${input.slice(0, lastColon + 1)}${high.toString(16)}:${low.toString(16)}`;
  }

  const halves = input.split("::");
  if (halves.length > 2) return null;
  const left = halves[0] ? halves[0].split(":") : [];
  const right = halves[1] ? halves[1].split(":") : [];
  const groups = [...left, ...right];
  if (groups.some((group) => !/^[0-9a-f]{1,4}$/.test(group))) return null;
  const missing = 8 - groups.length;
  if (halves.length === 1 ? missing !== 0 : missing < 1) return null;
  const expanded = halves.length === 2
    ? [...left, ...Array<number>(missing).fill(0), ...right]
    : groups.map((group) => Number.parseInt(group, 16));
  return expanded.map((group) =>
    typeof group === "string" ? Number.parseInt(group, 16) : group,
  );
}

function formatIpv6(groups: readonly number[]): string {
  // RFC 5952-style compression: lowercase, no leading zeroes, first longest
  // run of two or more zero groups is compressed.
  let bestStart = -1;
  let bestLength = 0;
  for (let index = 0; index < groups.length; ) {
    if (groups[index] !== 0) {
      index += 1;
      continue;
    }
    let end = index;
    while (end < groups.length && groups[end] === 0) end += 1;
    const length = end - index;
    if (length >= 2 && length > bestLength) {
      bestStart = index;
      bestLength = length;
    }
    index = end;
  }
  const hex = groups.map((group) => group.toString(16));
  if (bestStart < 0) return hex.join(":");
  const left = hex.slice(0, bestStart).join(":");
  const right = hex.slice(bestStart + bestLength).join(":");
  return `${left}::${right}`;
}

/**
 * Normalize a trusted IP without retaining it. IPv4-mapped IPv6 addresses are
 * folded to IPv4 so equivalent clients cannot obtain separate counters.
 */
export function normalizeTrustedIpAddress(value: string): string {
  let candidate = value.trim();
  if (candidate.startsWith("[") && candidate.endsWith("]")) {
    candidate = candidate.slice(1, -1);
  }
  if (!candidate || candidate.includes(",") || candidate.includes("%")) {
    throw new TrustedIdentityError();
  }
  const ipv4 = parseIpv4(candidate);
  if (ipv4) return ipv4.join(".");
  if (isIP(candidate) !== 6) throw new TrustedIdentityError();
  const groups = parseIpv6Groups(candidate);
  if (!groups || groups.length !== 8) throw new TrustedIdentityError();
  const mapped = groups.slice(0, 5).every((group) => group === 0) && groups[5] === 0xffff;
  if (mapped) {
    return [
      (groups[6] ?? 0) >> 8,
      (groups[6] ?? 0) & 0xff,
      (groups[7] ?? 0) >> 8,
      (groups[7] ?? 0) & 0xff,
    ].join(".");
  }
  return formatIpv6(groups);
}

/** Local/test identifiers are intentionally separate from production IP identity. */
export function normalizeLocalClientIdentifier(value: string): string {
  const normalized = value.trim().replace(/\s+/g, " ").toLowerCase();
  if (!normalized || normalized.length > 128) throw new TrustedIdentityError();
  return normalized;
}

const DOCUMENTED_RATE_LIMIT_PLACEHOLDERS = new Set([
  "replace-with-a-long-random-server-only-secret",
  "playwright-only-rate-limit-secret-32chars",
  "your-rate-limit-secret",
  "your-rate-limit-secret-here",
  "change-me-rate-limit-secret",
  "example-rate-limit-secret",
  "example-secret",
  "placeholder",
  "changeme",
]);

export function requireRateLimitSecret(env: RateLimitEnvironment): string {
  const secret = env.RATE_LIMIT_SECRET;
  // A long, random server-side secret is required in every mode. There is no
  // insecure fallback and no secret is included in errors or logs. Reject the
  // values used in setup examples as well as obvious repeated-character
  // placeholders, even when they happen to exceed the minimum length.
  const normalized = secret?.trim().toLowerCase();
  if (
    !secret ||
    !normalized ||
    normalized.length < 32 ||
    DOCUMENTED_RATE_LIMIT_PLACEHOLDERS.has(normalized) ||
    normalized.includes("replace-with") ||
    normalized.includes("placeholder") ||
    /^(.)\1+$/.test(normalized)
  ) {
    throw new RateLimitConfigurationError();
  }
  return secret;
}

function isLoopbackHostname(hostname: string): boolean {
  const normalized = hostname.trim().toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  return (
    normalized === "localhost" ||
    normalized === "::1" ||
    (isIP(normalized) === 4 && normalized.startsWith("127."))
  );
}

/** Local/test identity is available only to a loopback request/Host pair. */
function isLoopbackRequest(request: Request): boolean {
  try {
    const requestUrl = new URL(request.url);
    if (!isLoopbackHostname(requestUrl.hostname)) return false;
    const host = request.headers.get("host");
    if (host && !isLoopbackHostname(new URL(`${requestUrl.protocol}//${host}`).hostname)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolve identity only from an explicitly trusted deployment signal.
 * Production defaults to Vercel; local/test mode is isolated by NODE_ENV and,
 * for a production-mode local server, an additional explicit opt-in. The E2E
 * server also binds to loopback; this request check prevents an accidentally
 * exposed local-mode server from minting identity for a non-loopback client.
 */
export function resolveTrustedClientIdentifier(
  request: Request,
  env: RateLimitEnvironment,
): string {
  const mode = env.RATE_LIMIT_IDENTITY_MODE ?? (env.NODE_ENV === "production" ? "vercel" : "local");
  if (mode === "local") {
    // Any affirmative platform signal fails closed; local/test identity can
    // never be enabled on Vercel, including an explicit local opt-in.
    if (env.VERCEL && env.VERCEL !== "0") throw new TrustedIdentityError();
    if (env.NODE_ENV === "production" && env.RATE_LIMIT_ALLOW_LOCAL_IDENTITY !== "1") {
      throw new TrustedIdentityError();
    }
    if (!isLoopbackRequest(request)) throw new TrustedIdentityError();
    const supplied = request.headers.get(LOCAL_CLIENT_ID_HEADER);
    const fallback = env.RATE_LIMIT_LOCAL_CLIENT_ID?.trim() || "local-development";
    return normalizeLocalClientIdentifier(supplied ?? fallback);
  }
  if (mode !== "vercel" || env.VERCEL !== "1") throw new TrustedIdentityError();
  // Vercel's official request-header documentation states that it overwrites
  // X-Forwarded-For to prevent IP spoofing. Do not accept this header from a
  // non-Vercel deployment or from an unverified proxy chain.
  const forwarded = request.headers.get("x-forwarded-for");
  if (!forwarded) throw new TrustedIdentityError();
  return normalizeTrustedIpAddress(forwarded);
}

/** HMAC key incorporates both the normalized identity and the fixed window. */
export function deriveRateLimitKey(
  normalizedClientIdentifier: string,
  windowStart: Date,
  secret: string,
): string {
  if (!normalizedClientIdentifier || !Number.isFinite(windowStart.getTime()) || !secret) {
    throw new RateLimitConfigurationError();
  }
  return createHmac("sha256", secret)
    .update(
      `aurel-voyages:inquiry-rate-limit:v1\n${normalizedClientIdentifier}\n${windowStart.toISOString()}`,
    )
    .digest("hex");
}

/** Ceiling avoids telling a client to retry before the fixed window ends. */
export function retryAfterSeconds(now: Date, windowEnd: Date): number {
  const remaining = windowEnd.getTime() - now.getTime();
  if (!Number.isFinite(remaining)) throw new RateLimitConfigurationError();
  return Math.max(0, Math.ceil(remaining / 1000));
}

export interface RateLimitAttemptInput {
  /** HMAC-derived key only; raw/normalized client identifiers never cross this boundary. */
  key: string;
  windowStart: Date;
  expiresAt: Date;
  now: Date;
}

export interface InquiryRateLimitRepository {
  consumeAttempt(input: RateLimitAttemptInput): Promise<number>;
  /** Delete only rows whose fixed window ended at least 24 hours ago. */
  cleanupExpired(cutoff: Date): Promise<number>;
}

export interface RateLimitDecision {
  allowed: boolean;
  count: number;
  retryAfterSeconds: number;
  window: FixedWindow;
}

/**
 * Consume before any body parsing. The repository performs one atomic PostgreSQL
 * upsert; this module never implements a read-then-write or in-memory counter.
 */
export async function consumeInquiryRateLimit({
  clientIdentifier,
  secret,
  now,
  responseNow,
  repository,
}: {
  clientIdentifier: string;
  secret: string;
  now: Date;
  /** Optional response-time clock; defaults to the consumption timestamp. */
  responseNow?: () => Date;
  repository: InquiryRateLimitRepository;
}): Promise<RateLimitDecision> {
  const window = getInquiryFixedWindow(now);
  const key = deriveRateLimitKey(clientIdentifier, window.start, secret);
  let count: number;
  try {
    count = await repository.consumeAttempt({
      key,
      windowStart: window.start,
      expiresAt: window.end,
      now,
    });
  } catch {
    throw new RateLimitStoreError();
  }
  if (!Number.isSafeInteger(count) || count < 1) throw new RateLimitStoreError();

  // Opportunistic maintenance runs only for the first attempt in a new window.
  // The cutoff is 24 hours old, so current and recent windows are never removed.
  if (count === 1) {
    try {
      await repository.cleanupExpired(
        new Date(now.getTime() - INQUIRY_RATE_LIMIT_CLEANUP_AFTER_MS),
      );
    } catch {
      throw new RateLimitStoreError();
    }
  }

  // Repository and cleanup work can cross a fixed-window boundary. Read the
  // injected response clock only now, but retain the window that consumed this
  // attempt; never silently move the retry deadline to a later window.
  const responseTime = responseNow ? responseNow() : now;
  return {
    allowed: count <= INQUIRY_RATE_LIMIT_MAX_ATTEMPTS,
    count,
    retryAfterSeconds: retryAfterSeconds(responseTime, window.end),
    window,
  };
}
