import { describe, expect, it, vi } from "vitest";
import {
  INQUIRY_RATE_LIMIT_CLEANUP_AFTER_MS,
  INQUIRY_RATE_LIMIT_MAX_ATTEMPTS,
  INQUIRY_RATE_LIMIT_WINDOW_MS,
  LOCAL_CLIENT_ID_HEADER,
  RateLimitConfigurationError,
  RateLimitStoreError,
  TrustedIdentityError,
  consumeInquiryRateLimit,
  deriveRateLimitKey,
  getInquiryFixedWindow,
  normalizeLocalClientIdentifier,
  normalizeTrustedIpAddress,
  requireRateLimitSecret,
  resolveTrustedClientIdentifier,
  retryAfterSeconds,
  type RateLimitAttemptInput,
} from "@/lib/rate-limit";

const secret = "unit-test-secret-that-is-long-enough-32chars";
const start = new Date("2027-01-01T00:00:00.000Z");

function repositoryWithCount(count: number) {
  const inputs: RateLimitAttemptInput[] = [];
  const cleanup = vi.fn(async (): Promise<number> => 0);
  return {
    inputs,
    cleanup,
    async consumeAttempt(input: RateLimitAttemptInput) {
      inputs.push(input);
      return count;
    },
    cleanupExpired: cleanup,
  };
}

describe("fixed-window rate limiting", () => {
  it("uses exact 15-minute epoch-aligned half-open windows", () => {
    expect(INQUIRY_RATE_LIMIT_WINDOW_MS).toBe(900_000);
    expect(getInquiryFixedWindow(new Date("2027-01-01T00:14:59.999Z"))).toEqual({
      start,
      end: new Date("2027-01-01T00:15:00.000Z"),
    });
    expect(getInquiryFixedWindow(new Date("2027-01-01T00:15:00.000Z"))).toEqual({
      start: new Date("2027-01-01T00:15:00.000Z"),
      end: new Date("2027-01-01T00:30:00.000Z"),
    });
  });

  it("allows the tenth attempt and rejects the eleventh", async () => {
    for (let attempt = 1; attempt <= INQUIRY_RATE_LIMIT_MAX_ATTEMPTS; attempt += 1) {
      const repository = repositoryWithCount(attempt);
      const decision = await consumeInquiryRateLimit({
        clientIdentifier: "192.0.2.10",
        secret,
        now: start,
        repository,
      });
      expect(decision.allowed).toBe(true);
      expect(decision.count).toBe(attempt);
    }
    const decision = await consumeInquiryRateLimit({
      clientIdentifier: "192.0.2.10",
      secret,
      now: start,
      repository: repositoryWithCount(11),
    });
    expect(decision.allowed).toBe(false);
    expect(decision.count).toBe(11);
  });

  it("changes the HMAC key at exact window rollover", async () => {
    const first = repositoryWithCount(1);
    const second = repositoryWithCount(1);
    await consumeInquiryRateLimit({
      clientIdentifier: "192.0.2.10",
      secret,
      now: new Date("2027-01-01T00:14:59.999Z"),
      repository: first,
    });
    await consumeInquiryRateLimit({
      clientIdentifier: "192.0.2.10",
      secret,
      now: new Date("2027-01-01T00:15:00.000Z"),
      repository: second,
    });
    expect(first.inputs[0]?.key).not.toBe(second.inputs[0]?.key);
    expect(first.inputs[0]?.expiresAt).toEqual(new Date("2027-01-01T00:15:00.000Z"));
    expect(second.inputs[0]?.windowStart).toEqual(new Date("2027-01-01T00:15:00.000Z"));
  });

  it("calculates an accurate integer Retry-After with ceiling semantics", () => {
    const end = new Date("2027-01-01T00:15:00.000Z");
    expect(retryAfterSeconds(start, end)).toBe(900);
    expect(retryAfterSeconds(new Date("2027-01-01T00:07:30.000Z"), end)).toBe(450);
    expect(retryAfterSeconds(new Date("2027-01-01T00:14:59.100Z"), end)).toBe(1);
    expect(retryAfterSeconds(end, end)).toBe(0);
    expect(retryAfterSeconds(new Date("2027-01-01T00:15:00.001Z"), end)).toBe(0);
  });

  it("uses the response clock after a delayed repository without moving the consumed window", async () => {
    let responseTime = new Date("2027-01-01T00:07:30.000Z");
    const repository = repositoryWithCount(11);
    repository.consumeAttempt = async (input) => {
      repository.inputs.push(input);
      responseTime = new Date("2027-01-01T00:14:59.100Z");
      return 11;
    };
    const decision = await consumeInquiryRateLimit({
      clientIdentifier: "192.0.2.10",
      secret,
      now: new Date("2027-01-01T00:07:30.000Z"),
      responseNow: () => responseTime,
      repository,
    });
    expect(decision.retryAfterSeconds).toBe(1);
    expect(decision.window.end).toEqual(new Date("2027-01-01T00:15:00.000Z"));
  });

  it("keeps the original window end when a delayed response crosses the boundary", async () => {
    let responseTime = new Date("2027-01-01T00:14:59.900Z");
    const repository = repositoryWithCount(11);
    repository.consumeAttempt = async (input) => {
      repository.inputs.push(input);
      responseTime = new Date("2027-01-01T00:15:00.100Z");
      return 11;
    };
    const decision = await consumeInquiryRateLimit({
      clientIdentifier: "192.0.2.10",
      secret,
      now: new Date("2027-01-01T00:14:59.900Z"),
      responseNow: () => responseTime,
      repository,
    });
    expect(decision.retryAfterSeconds).toBe(0);
    expect(decision.window).toEqual({
      start,
      end: new Date("2027-01-01T00:15:00.000Z"),
    });
    expect(repository.inputs[0]?.windowStart).toEqual(start);
  });

  it("cleans up only rows at least 24 hours past their window", async () => {
    const repository = repositoryWithCount(1);
    const now = new Date("2027-01-03T00:00:00.000Z");
    await consumeInquiryRateLimit({ clientIdentifier: "client", secret, now, repository });
    expect(repository.cleanup).toHaveBeenCalledWith(
      new Date(now.getTime() - INQUIRY_RATE_LIMIT_CLEANUP_AFTER_MS),
    );
  });

  it("fails closed when consumption or cleanup fails", async () => {
    const consumeFailure = repositoryWithCount(1);
    consumeFailure.consumeAttempt = vi.fn().mockRejectedValue(new Error("database details"));
    await expect(
      consumeInquiryRateLimit({ clientIdentifier: "client", secret, now: start, repository: consumeFailure }),
    ).rejects.toBeInstanceOf(RateLimitStoreError);

    const cleanupFailure = repositoryWithCount(1);
    cleanupFailure.cleanupExpired = vi.fn().mockRejectedValue(new Error("database details"));
    await expect(
      consumeInquiryRateLimit({ clientIdentifier: "client", secret, now: start, repository: cleanupFailure }),
    ).rejects.toBeInstanceOf(RateLimitStoreError);
  });
});

describe("identity normalization and HMAC keys", () => {
  it("normalizes IPv4, IPv6 and IPv4-mapped IPv6 identities", () => {
    expect(normalizeTrustedIpAddress(" 192.0.2.1 ")).toBe("192.0.2.1");
    expect(normalizeTrustedIpAddress("2001:0DB8:0:0:0:0:0:1")).toBe("2001:db8::1");
    expect(normalizeTrustedIpAddress("::ffff:192.0.2.1")).toBe("192.0.2.1");
    expect(normalizeTrustedIpAddress("::1")).toBe("::1");
  });

  it("rejects malformed or multi-value forwarding identities", () => {
    for (const value of ["", "not-an-ip", "192.0.2.1, 192.0.2.2", "fe80::1%eth0"]) {
      expect(() => normalizeTrustedIpAddress(value)).toThrow(TrustedIdentityError);
    }
  });

  it("normalizes local/test identifiers without using them in production", () => {
    expect(normalizeLocalClientIdentifier("  Test   Client ")).toBe("test client");
    const request = new Request("http://localhost:3000/api/inquiries", {
      headers: { [LOCAL_CLIENT_ID_HEADER]: "Test Client" },
    });
    expect(
      resolveTrustedClientIdentifier(request, {
        NODE_ENV: "test",
        RATE_LIMIT_SECRET: secret,
      }),
    ).toBe("test client");
  });

  it("binds explicit local/test identity to loopback requests", () => {
    const env = {
      NODE_ENV: "test",
      RATE_LIMIT_IDENTITY_MODE: "local",
      RATE_LIMIT_SECRET: secret,
    } as const;
    const nonLoopback = new Request("https://example.com/api/inquiries", {
      headers: { [LOCAL_CLIENT_ID_HEADER]: "local-test-client", Host: "example.com" },
    });
    expect(() => resolveTrustedClientIdentifier(nonLoopback, env)).toThrow(TrustedIdentityError);
    const spoofedHost = new Request("https://example.com/api/inquiries", {
      headers: { [LOCAL_CLIENT_ID_HEADER]: "local-test-client", Host: "127.0.0.1:3000" },
    });
    expect(() => resolveTrustedClientIdentifier(spoofedHost, env)).toThrow(TrustedIdentityError);
    const loopback = new Request("http://127.0.0.1:3000/api/inquiries", {
      headers: { [LOCAL_CLIENT_ID_HEADER]: "local-test-client", Host: "127.0.0.1:3000" },
    });
    expect(resolveTrustedClientIdentifier(loopback, env)).toBe("local-test-client");
  });

  it("requires Vercel identity in production and never trusts a header elsewhere", () => {
    const request = new Request("https://example.com/api/inquiries", {
      headers: { "x-forwarded-for": "192.0.2.1" },
    });
    expect(
      resolveTrustedClientIdentifier(request, {
        NODE_ENV: "production",
        VERCEL: "1",
        RATE_LIMIT_SECRET: secret,
      }),
    ).toBe("192.0.2.1");
    expect(() =>
      resolveTrustedClientIdentifier(request, {
        NODE_ENV: "production",
        RATE_LIMIT_SECRET: secret,
      }),
    ).toThrow(TrustedIdentityError);
  });

  it("requires an explicit opt-in for production-mode local identity", () => {
    const request = new Request("http://localhost:3000/api/inquiries");
    expect(() =>
      resolveTrustedClientIdentifier(request, {
        NODE_ENV: "production",
        RATE_LIMIT_IDENTITY_MODE: "local",
        RATE_LIMIT_SECRET: secret,
      }),
    ).toThrow(TrustedIdentityError);
    expect(
      resolveTrustedClientIdentifier(request, {
        NODE_ENV: "production",
        RATE_LIMIT_IDENTITY_MODE: "local",
        RATE_LIMIT_ALLOW_LOCAL_IDENTITY: "1",
        RATE_LIMIT_SECRET: secret,
      }),
    ).toBe("local-development");
  });

  it("never enables local or test identity on Vercel", () => {
    const request = new Request("https://example.com/api/inquiries", {
      headers: { [LOCAL_CLIENT_ID_HEADER]: "local-test-client" },
    });
    for (const nodeEnv of ["production", "test"] as const) {
      expect(() =>
        resolveTrustedClientIdentifier(request, {
          NODE_ENV: nodeEnv,
          VERCEL: "1",
          RATE_LIMIT_IDENTITY_MODE: "local",
          RATE_LIMIT_ALLOW_LOCAL_IDENTITY: "1",
          RATE_LIMIT_SECRET: secret,
        }),
      ).toThrow(TrustedIdentityError);
    }
  });

  it("requires a strong server-only secret and rejects documented placeholders", () => {
    expect(() => requireRateLimitSecret({})).toThrow(RateLimitConfigurationError);
    expect(() => requireRateLimitSecret({ RATE_LIMIT_SECRET: "short" })).toThrow(
      RateLimitConfigurationError,
    );
    for (const placeholder of [
      "replace-with-a-long-random-server-only-secret",
      "playwright-only-rate-limit-secret-32chars",
      "a".repeat(32),
      "placeholder-rate-limit-secret-that-is-long-enough",
    ]) {
      expect(() => requireRateLimitSecret({ RATE_LIMIT_SECRET: placeholder })).toThrow(
        RateLimitConfigurationError,
      );
    }
    expect(requireRateLimitSecret({ RATE_LIMIT_SECRET: secret })).toBe(secret);
  });

  it("derives deterministic HMAC-SHA256 keys incorporating identity and window", () => {
    const first = deriveRateLimitKey("192.0.2.1", start, secret);
    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(first).toBe(deriveRateLimitKey("192.0.2.1", start, secret));
    expect(first).not.toBe(deriveRateLimitKey("192.0.2.2", start, secret));
    expect(first).not.toBe(
      deriveRateLimitKey("192.0.2.1", new Date("2027-01-01T00:15:00.000Z"), secret),
    );
    expect(first).not.toBe(deriveRateLimitKey("192.0.2.1", start, `${secret}-other`));
    expect(first).not.toContain("192.0.2.1");
  });
});
