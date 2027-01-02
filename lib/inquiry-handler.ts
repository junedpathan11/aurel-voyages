import { InquiryStoreError } from "@/lib/inquiry-errors";
import { getSiteOrigin } from "@/lib/seo";
import {
  inquiryFieldErrors,
  inquirySchema,
  type InquiryFieldErrors,
} from "@/lib/inquiry-validation";
import {
  consumeInquiryRateLimit,
  requireRateLimitSecret,
  resolveTrustedClientIdentifier,
  type InquiryRateLimitRepository,
  type RateLimitEnvironment,
} from "@/lib/rate-limit";

export const MAX_INQUIRY_BODY_BYTES = 16 * 1024;

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
} as const;

export interface InquiryRepository {
  createInquiry(input: {
    name: string;
    email: string;
    interest?: string;
    message: string;
  }): Promise<void>;
}

export interface InquiryHandlerDependencies {
  now: () => Date;
  env: RateLimitEnvironment;
  rateLimitRepository: InquiryRateLimitRepository;
  inquiryRepository: InquiryRepository;
  /** Optional seam for deterministic identity tests; production uses the default. */
  resolveClientIdentifier?: (request: Request, env: RateLimitEnvironment) => string;
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
  headers: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...NO_CACHE_HEADERS,
      ...headers,
    },
  });
}

function temporaryUnavailable(): Response {
  return jsonResponse({ error: "temporarily_unavailable" }, 503);
}

function hasJsonContentType(request: Request): boolean {
  const contentType = request.headers.get("content-type");
  const mediaType = contentType?.split(";", 1)[0]?.trim().toLowerCase();
  return (
    mediaType === "application/json" ||
    (mediaType?.startsWith("application/") && mediaType.endsWith("+json")) === true
  );
}

function invalidSubmission(fields?: InquiryFieldErrors): Response {
  return jsonResponse(
    fields && Object.keys(fields).length > 0
      ? { error: "invalid_submission", fields }
      : { error: "invalid_submission" },
    400,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** A non-empty honeypot gets the same generic success response as a real save. */
function isHoneypotSubmission(value: unknown): boolean {
  return isRecord(value) && typeof value.website === "string" && value.website.trim().length > 0;
}

/**
 * Browser same-origin protection. Non-browser/API clients may omit Origin;
 * when it is present it must match the request URL or configured public origin.
 * Explicitly local/test mode may also match the request Host for `next start`.
 * An explicit cross-site Fetch Metadata signal is rejected; no forwarding
 * header is trusted here.
 */
export function isAllowedInquiryRequestOrigin(
  request: Request,
  env: RateLimitEnvironment = {},
): boolean {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const requestUrl = new URL(request.url);
      const expectedOrigins = new Set([requestUrl.origin]);
      if (env.NEXT_PUBLIC_SITE_URL?.trim()) {
        expectedOrigins.add(getSiteOrigin(env).origin);
      }
      // `next start -H 0.0.0.0` can expose an internal request URL while the
      // browser sends the public host in Origin. Only explicitly local/test
      // mode may use the request Host as a fallback; production Vercel uses
      // the configured site origin and never trusts forwarding headers.
      const localMode =
        env.RATE_LIMIT_IDENTITY_MODE === "local" ||
        (env.NODE_ENV !== "production" && env.VERCEL !== "1");
      if (localMode && env.VERCEL !== "1") {
        const host = request.headers.get("host");
        if (host) expectedOrigins.add(`${requestUrl.protocol}//${host}`);
      }
      if (!expectedOrigins.has(new URL(origin).origin)) return false;
    } catch {
      return false;
    }
  }
  return request.headers.get("sec-fetch-site") !== "cross-site";
}

class InvalidInquiryBody extends Error {}

async function readJsonBody(request: Request): Promise<unknown> {
  const contentLength = request.headers.get("content-length");
  if (contentLength !== null) {
    const normalized = contentLength.trim();
    if (!/^\d+$/.test(normalized)) throw new InvalidInquiryBody();
    const length = Number(normalized);
    if (!Number.isSafeInteger(length) || length > MAX_INQUIRY_BODY_BYTES) {
      throw new InvalidInquiryBody();
    }
  }

  if (!request.body) {
    // Let JSON parsing produce the same safe 400 for an empty body.
    try {
      return JSON.parse(await request.text());
    } catch {
      throw new InvalidInquiryBody();
    }
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > MAX_INQUIRY_BODY_BYTES) {
        await reader.cancel().catch(() => undefined);
        throw new InvalidInquiryBody();
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof InvalidInquiryBody) throw error;
    throw new InvalidInquiryBody();
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return JSON.parse(text);
  } catch {
    throw new InvalidInquiryBody();
  }
}

/**
 * Inject the clock and both repositories for deterministic tests. The route
 * handler is deliberately separate from Prisma so integration tests can use
 * real PostgreSQL repositories without importing the public-page data layer.
 */
export async function handleInquiryPost(
  request: Request,
  dependencies: InquiryHandlerDependencies,
): Promise<Response> {
  let decision: Awaited<ReturnType<typeof consumeInquiryRateLimit>>;
  try {
    const now = dependencies.now();
    const clientIdentifier = dependencies.resolveClientIdentifier
      ? dependencies.resolveClientIdentifier(request, dependencies.env)
      : resolveTrustedClientIdentifier(request, dependencies.env);
    const secret = requireRateLimitSecret(dependencies.env);
    // This is intentionally the first operation after identity/configuration
    // resolution: malformed JSON, oversized bodies and honeypots all count.
    decision = await consumeInquiryRateLimit({
      clientIdentifier,
      secret,
      now,
      responseNow: dependencies.now,
      repository: dependencies.rateLimitRepository,
    });
  } catch {
    // Identity, secret and rate-limit store failures all fail closed.
    return temporaryUnavailable();
  }

  if (!decision.allowed) {
    return jsonResponse({ error: "rate_limited" }, 429, {
      "Retry-After": String(decision.retryAfterSeconds),
    });
  }

  if (!isAllowedInquiryRequestOrigin(request, dependencies.env)) return invalidSubmission();
  if (!hasJsonContentType(request)) {
    return jsonResponse({ error: "unsupported_media_type" }, 415);
  }

  let payload: unknown;
  try {
    payload = await readJsonBody(request);
  } catch {
    return invalidSubmission();
  }

  if (isHoneypotSubmission(payload)) return jsonResponse({ ok: true }, 201);

  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success) return invalidSubmission(inquiryFieldErrors(parsed.error));

  try {
    await dependencies.inquiryRepository.createInquiry({
      name: parsed.data.name,
      email: parsed.data.email,
      interest: parsed.data.interest,
      message: parsed.data.message,
    });
  } catch (error) {
    if (error instanceof InquiryStoreError) return temporaryUnavailable();
    return jsonResponse({ error: "unexpected_error" }, 500);
  }

  // The browser owns the explicit "demo inquiry saved for review" copy. The
  // API returns the same generic body for valid and honeypot submissions so it
  // does not reveal whether a bot triggered the honeypot.
  return jsonResponse({ ok: true }, 201);
}

/** Exported for focused unit tests of the bounded body reader behaviour. */
export const inquiryBodyReader = readJsonBody;
