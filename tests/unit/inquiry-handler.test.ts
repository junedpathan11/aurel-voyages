import { describe, expect, it, vi } from "vitest";
import { InquiryStoreError } from "@/lib/inquiry-errors";
import {
  MAX_INQUIRY_BODY_BYTES,
  handleInquiryPost,
  inquiryBodyReader,
  isAllowedInquiryRequestOrigin,
  type InquiryHandlerDependencies,
  type InquiryRepository,
} from "@/lib/inquiry-handler";
import type { InquiryRateLimitRepository, RateLimitAttemptInput } from "@/lib/rate-limit";

const secret = "handler-test-secret-that-is-long-enough-32chars";
const now = new Date("2027-01-01T00:07:30.000Z");
const validPayload = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  interest: "Kyoto",
  message: "I would like to plan a quiet journey.",
  website: "",
};

class FakeRateLimitRepository implements InquiryRateLimitRepository {
  count = 0;
  inputs: RateLimitAttemptInput[] = [];
  failConsume = false;
  failCleanup = false;

  async consumeAttempt(input: RateLimitAttemptInput): Promise<number> {
    this.inputs.push(input);
    if (this.failConsume) throw new Error("sensitive database failure");
    this.count += 1;
    return this.count;
  }

  async cleanupExpired(): Promise<number> {
    if (this.failCleanup) throw new Error("sensitive database failure");
    return 0;
  }
}

function setup(overrides: Partial<InquiryHandlerDependencies> = {}) {
  const rateLimitRepository = new FakeRateLimitRepository();
  const inquiryRepository: InquiryRepository = { createInquiry: vi.fn().mockResolvedValue(undefined) };
  const dependencies: InquiryHandlerDependencies = {
    now: () => now,
    env: { NODE_ENV: "test", RATE_LIMIT_SECRET: secret },
    rateLimitRepository,
    inquiryRepository,
    resolveClientIdentifier: () => "test-client",
    ...overrides,
  };
  return { dependencies, rateLimitRepository, inquiryRepository };
}

function request(body: BodyInit | null = JSON.stringify(validPayload), init: RequestInit = {}) {
  return new Request("http://localhost:3000/api/inquiries", {
    ...init,
    method: "POST",
    headers: { "Content-Type": "application/json", ...init.headers },
    body,
  });
}

describe("inquiry request origin protection", () => {
  it("uses the configured public origin without trusting forwarding headers", () => {
    const request = new Request("http://internal:3000/api/inquiries", {
      headers: {
        Origin: "https://journeys.example",
        Host: "internal:3000",
        "X-Forwarded-For": "192.0.2.1",
      },
    });
    expect(
      isAllowedInquiryRequestOrigin(request, {
        VERCEL: "1",
        RATE_LIMIT_IDENTITY_MODE: "vercel",
        NEXT_PUBLIC_SITE_URL: "https://journeys.example",
      }),
    ).toBe(true);
    expect(
      isAllowedInquiryRequestOrigin(request, {
        VERCEL: "1",
        RATE_LIMIT_IDENTITY_MODE: "vercel",
        NEXT_PUBLIC_SITE_URL: "https://other.example",
      }),
    ).toBe(false);
  });

  it("permits the request-host fallback only in explicitly local/test identity mode", () => {
    const request = new Request("http://internal:3000/api/inquiries", {
      headers: { Origin: "http://127.0.0.1:3000", Host: "127.0.0.1:3000" },
    });
    expect(
      isAllowedInquiryRequestOrigin(request, {
        NODE_ENV: "production",
        RATE_LIMIT_IDENTITY_MODE: "local",
        RATE_LIMIT_ALLOW_LOCAL_IDENTITY: "1",
      }),
    ).toBe(true);
    expect(
      isAllowedInquiryRequestOrigin(request, {
        NODE_ENV: "production",
        RATE_LIMIT_IDENTITY_MODE: "vercel",
        VERCEL: "1",
      }),
    ).toBe(false);
  });
});

describe("inquiry route handler", () => {
  it("saves one valid demo inquiry and returns a generic non-cacheable 201", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    const response = await handleInquiryPost(request(), dependencies);
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(response.headers.get("X-Robots-Tag")).toContain("noindex");
    expect(inquiryRepository.createInquiry).toHaveBeenCalledTimes(1);
    expect(rateLimitRepository.inputs).toHaveLength(1);
    expect(rateLimitRepository.inputs[0]?.key).not.toContain("test-client");
  });

  it("returns safe field errors and preserves the attempt count for invalid input", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    const response = await handleInquiryPost(
      request(JSON.stringify({ ...validPayload, email: "bad" })),
      dependencies,
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      error: "invalid_submission",
      fields: { email: "Enter a valid email address." },
    });
    expect(inquiryRepository.createInquiry).not.toHaveBeenCalled();
    expect(rateLimitRepository.inputs).toHaveLength(1);
  });

  it("counts malformed JSON and oversized requests before returning 400", async () => {
    const malformed = setup();
    expect((await handleInquiryPost(request("{not json"), malformed.dependencies)).status).toBe(400);
    expect(malformed.rateLimitRepository.inputs).toHaveLength(1);

    const oversized = setup();
    const response = await handleInquiryPost(
      request(JSON.stringify({ ...validPayload, message: "x".repeat(MAX_INQUIRY_BODY_BYTES) }), {
        headers: { "Content-Length": String(MAX_INQUIRY_BODY_BYTES + 1) },
      }),
      oversized.dependencies,
    );
    expect(response.status).toBe(400);
    expect(oversized.rateLimitRepository.inputs).toHaveLength(1);
    expect(oversized.inquiryRepository.createInquiry).not.toHaveBeenCalled();
  });

  it("enforces the actual stream size when Content-Length is absent", async () => {
    const body = new Uint8Array(MAX_INQUIRY_BODY_BYTES + 1);
    await expect(inquiryBodyReader(request(body))).rejects.toThrow();
  });

  it("returns a generic 201 for a honeypot without creating an inquiry", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    const response = await handleInquiryPost(
      request(JSON.stringify({ ...validPayload, website: "https://spam.example" })),
      dependencies,
    );
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ ok: true });
    expect(inquiryRepository.createInquiry).not.toHaveBeenCalled();
    expect(rateLimitRepository.inputs).toHaveLength(1);
  });

  it("allows ten attempts, rejects the eleventh with Retry-After, and never inserts then", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const response = await handleInquiryPost(request(), dependencies);
      expect(response.status).toBe(201);
    }
    expect(inquiryRepository.createInquiry).toHaveBeenCalledTimes(10);
    const response = await handleInquiryPost(request(), dependencies);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("450");
    expect(inquiryRepository.createInquiry).toHaveBeenCalledTimes(10);
    expect(rateLimitRepository.inputs).toHaveLength(11);
  });

  it("uses the response-time clock for Retry-After after a delayed repository", async () => {
    let responseTime = new Date("2027-01-01T00:14:59.900Z");
    const store = setup({ now: () => responseTime });
    store.rateLimitRepository.count = 10;
    store.rateLimitRepository.consumeAttempt = async (input) => {
      store.rateLimitRepository.inputs.push(input);
      store.rateLimitRepository.count += 1;
      responseTime = new Date("2027-01-01T00:15:00.100Z");
      return 11;
    };
    const response = await handleInquiryPost(request(), store.dependencies);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("0");
    expect(store.inquiryRepository.createInquiry).not.toHaveBeenCalled();
    expect(store.rateLimitRepository.inputs[0]?.windowStart).toEqual(
      new Date("2027-01-01T00:00:00.000Z"),
    );
  });

  it("counts invalid attempts toward the same limit", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await handleInquiryPost(request("not json"), dependencies)).status).toBe(400);
    }
    const response = await handleInquiryPost(request(), dependencies);
    expect(response.status).toBe(429);
    expect(inquiryRepository.createInquiry).not.toHaveBeenCalled();
    expect(rateLimitRepository.inputs).toHaveLength(11);
  });

  it("fails closed for rate-limit store, identity and missing-secret failures", async () => {
    const store = setup();
    store.rateLimitRepository.failConsume = true;
    const storeResponse = await handleInquiryPost(request(), store.dependencies);
    expect(storeResponse.status).toBe(503);
    expect(await storeResponse.json()).toEqual({ error: "temporarily_unavailable" });
    expect(store.inquiryRepository.createInquiry).not.toHaveBeenCalled();

    const identity = setup({
      resolveClientIdentifier: undefined,
      env: { NODE_ENV: "production", RATE_LIMIT_SECRET: secret },
    });
    expect((await handleInquiryPost(request(), identity.dependencies)).status).toBe(503);
    expect(identity.rateLimitRepository.inputs).toHaveLength(0);

    const missingSecret = setup({
      resolveClientIdentifier: undefined,
      env: { NODE_ENV: "test" },
    });
    expect((await handleInquiryPost(request(), missingSecret.dependencies)).status).toBe(503);
  });

  it("maps an inquiry store failure to 503 and an unexpected failure to generic 500", async () => {
    const storeFailure = setup();
    vi.mocked(storeFailure.inquiryRepository.createInquiry).mockRejectedValueOnce(
      new InquiryStoreError(),
    );
    expect((await handleInquiryPost(request(), storeFailure.dependencies)).status).toBe(503);

    const unexpected = setup();
    vi.mocked(unexpected.inquiryRepository.createInquiry).mockRejectedValueOnce(
      new Error("private database error"),
    );
    const response = await handleInquiryPost(request(), unexpected.dependencies);
    expect(response.status).toBe(500);
    const body = await response.text();
    expect(JSON.parse(body)).toEqual({ error: "unexpected_error" });
    expect(body).not.toContain("private");
  });

  it("rejects non-JSON and missing media types after counting without persistence", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    const textResponse = await handleInquiryPost(
      request(JSON.stringify(validPayload), { headers: { "Content-Type": "text/plain" } }),
      dependencies,
    );
    expect(textResponse.status).toBe(415);
    expect(await textResponse.json()).toEqual({ error: "unsupported_media_type" });

    const missingTypeRequest = new Request("http://localhost:3000/api/inquiries", {
      method: "POST",
      body: JSON.stringify(validPayload),
    });
    const missingTypeResponse = await handleInquiryPost(missingTypeRequest, dependencies);
    expect(missingTypeResponse.status).toBe(415);
    expect(rateLimitRepository.inputs).toHaveLength(2);
    expect(inquiryRepository.createInquiry).not.toHaveBeenCalled();
  });

  it("rejects a cross-origin browser submission after consuming the attempt", async () => {
    const { dependencies, inquiryRepository, rateLimitRepository } = setup();
    const response = await handleInquiryPost(
      request(JSON.stringify(validPayload), { headers: { Origin: "https://attacker.example" } }),
      dependencies,
    );
    expect(response.status).toBe(400);
    expect(inquiryRepository.createInquiry).not.toHaveBeenCalled();
    expect(rateLimitRepository.inputs).toHaveLength(1);
  });
});
