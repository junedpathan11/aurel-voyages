import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { PrismaClient } from "@/generated/prisma/client";
import { handleInquiryPost, type InquiryHandlerDependencies } from "@/lib/inquiry-handler";
import {
  PostgresInquiryRateLimitRepository,
  PostgresInquiryRepository,
} from "@/lib/inquiry-repositories";
import type { InquiryRateLimitRepository } from "@/lib/rate-limit";
import {
  assertDedicatedTestDatabase,
  assertIntegrationTestDatabase,
  bootstrapTestDatabase,
} from "./test-database";

vi.mock("server-only", () => ({}));

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const describeWithDb = testDatabaseUrl ? describe : describe.skip;
const secret = "integration-test-secret-that-is-long-enough-32chars";
const fixedNow = new Date("2027-01-01T00:07:30.000Z");
const validPayload = {
  name: "Ada Lovelace",
  email: "ada@example.com",
  interest: "Kyoto, in stillness",
  message: "I would like to plan a quiet journey.",
  website: "",
};

function request(payload: unknown = validPayload, init: RequestInit = {}): Request {
  return new Request("http://localhost:3000/api/inquiries", {
    ...init,
    method: "POST",
    headers: { "Content-Type": "application/json", ...init.headers },
    body: typeof payload === "string" ? payload : JSON.stringify(payload),
  });
}

describeWithDb("PostgreSQL inquiry and atomic rate-limit integration", () => {
  let prisma: PrismaClient;
  let secondPrisma: PrismaClient;
  let rateLimitRepository: PostgresInquiryRateLimitRepository;
  let secondRateLimitRepository: PostgresInquiryRateLimitRepository;
  let inquiryRepository: PostgresInquiryRepository;
  let secondInquiryRepository: PostgresInquiryRepository;

  beforeAll(async () => {
    assertIntegrationTestDatabase(
      testDatabaseUrl,
      process.env.DATABASE_URL,
      process.env.E2E_DATABASE_URL,
    );
    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: testDatabaseUrl as string }),
    });
    secondPrisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: testDatabaseUrl as string }),
    });
    await bootstrapTestDatabase(prisma);
    rateLimitRepository = new PostgresInquiryRateLimitRepository(prisma);
    secondRateLimitRepository = new PostgresInquiryRateLimitRepository(secondPrisma);
    inquiryRepository = new PostgresInquiryRepository(prisma);
    secondInquiryRepository = new PostgresInquiryRepository(secondPrisma);
  });

  beforeEach(async () => {
    // Reachable only after the dedicated-database ownership guard/bootstrap.
    await prisma.inquiryRateLimit.deleteMany();
    await prisma.conciergeInquiry.deleteMany();
  });

  afterAll(async () => {
    await Promise.all([prisma?.$disconnect(), secondPrisma?.$disconnect()]);
  });

  function dependencies(
    rateRepository: InquiryRateLimitRepository = rateLimitRepository,
    inquiryStore: InquiryHandlerDependencies["inquiryRepository"] = inquiryRepository,
    clock: () => Date = () => fixedNow,
    identity?: InquiryHandlerDependencies["resolveClientIdentifier"],
  ): InquiryHandlerDependencies {
    return {
      now: clock,
      env: { NODE_ENV: "test", RATE_LIMIT_SECRET: secret },
      rateLimitRepository: rateRepository,
      inquiryRepository: inquiryStore,
      resolveClientIdentifier: identity ?? (() => "integration-client"),
    };
  }

  it("creates exactly one RECEIVED inquiry for a valid request", async () => {
    const response = await handleInquiryPost(
      request({ ...validPayload, name: "  Ada Lovelace  ", interest: "  Kyoto  " }),
      dependencies(),
    );
    expect(response.status).toBe(201);
    const rows = await prisma.conciergeInquiry.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      name: "Ada Lovelace",
      email: "ada@example.com",
      interest: "Kyoto",
      message: validPayload.message,
      status: "RECEIVED",
    });
  });

  it("creates no inquiry for invalid fields, malformed JSON or a honeypot", async () => {
    expect(
      (await handleInquiryPost(request({ ...validPayload, email: "bad" }), dependencies())).status,
    ).toBe(400);
    expect((await handleInquiryPost(request("{bad json"), dependencies())).status).toBe(400);
    expect(
      (
        await handleInquiryPost(
          request({ ...validPayload, website: "https://spam.example" }),
          dependencies(),
        )
      ).status,
    ).toBe(201);
    expect(await prisma.conciergeInquiry.count()).toBe(0);
    expect(await prisma.inquiryRateLimit.count()).toBe(1);
  });

  it("counts invalid submissions toward the tenth/eleventh attempt boundary", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await handleInquiryPost(request("not json"), dependencies())).status).toBe(400);
    }
    const response = await handleInquiryPost(request(), dependencies());
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("450");
    expect(await prisma.conciergeInquiry.count()).toBe(0);
    const row = await prisma.inquiryRateLimit.findFirst();
    expect(row?.count).toBe(11);
  });

  it("allows the tenth valid request and rejects the eleventh without an insert", async () => {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await handleInquiryPost(request(), dependencies())).status).toBe(201);
    }
    expect(await prisma.conciergeInquiry.count()).toBe(10);
    const response = await handleInquiryPost(request(), dependencies());
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("450");
    expect(await prisma.conciergeInquiry.count()).toBe(10);
    expect((await prisma.inquiryRateLimit.findFirst())?.count).toBe(11);
  });

  it("rolls over at the exact fixed-window boundary", async () => {
    let clock = fixedNow;
    const deps = dependencies(rateLimitRepository, inquiryRepository, () => clock);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await handleInquiryPost(request(), deps)).status).toBe(201);
    }
    clock = new Date("2027-01-01T00:15:00.000Z");
    expect((await handleInquiryPost(request(), deps)).status).toBe(201);
    expect(await prisma.conciergeInquiry.count()).toBe(11);
    expect(await prisma.inquiryRateLimit.count()).toBe(2);
  });

  it("uses the response clock after a delayed repository across the fixed-window boundary", async () => {
    let clock = new Date("2027-01-01T00:14:59.900Z");
    let calls = 0;
    const delayedRepository: InquiryRateLimitRepository = {
      async consumeAttempt(input) {
        const count = await rateLimitRepository.consumeAttempt(input);
        calls += 1;
        if (calls === 11) clock = new Date("2027-01-01T00:15:00.100Z");
        return count;
      },
      cleanupExpired: (cutoff) => rateLimitRepository.cleanupExpired(cutoff),
    };
    const deps = dependencies(delayedRepository, inquiryRepository, () => clock);
    for (let attempt = 0; attempt < 10; attempt += 1) {
      expect((await handleInquiryPost(request(), deps)).status).toBe(201);
    }
    const response = await handleInquiryPost(request(), deps);
    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("0");
    expect(await prisma.conciergeInquiry.count()).toBe(10);
    const row = await prisma.inquiryRateLimit.findFirst();
    expect(row?.windowStart).toEqual(new Date("2027-01-01T00:00:00.000Z"));
    expect(row?.count).toBe(11);
  });

  it("cannot be bypassed by concurrent requests through separate repository instances", async () => {
    const requests = Array.from({ length: 20 }, (_, index) => {
      const second = index % 2 === 1;
      return handleInquiryPost(
        request({ ...validPayload, email: `concurrent-${index}@example.com` }),
        dependencies(
          second ? secondRateLimitRepository : rateLimitRepository,
          second ? secondInquiryRepository : inquiryRepository,
        ),
      );
    });
    const responses = await Promise.all(requests);
    expect(responses.filter((response) => response.status === 201)).toHaveLength(10);
    expect(responses.filter((response) => response.status === 429)).toHaveLength(10);
    expect(await prisma.conciergeInquiry.count()).toBe(10);
    const rows = await prisma.inquiryRateLimit.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.count).toBe(20);
  });

  it("cleans up expired rows after 24 hours without deleting recent rows", async () => {
    const cutoff = new Date(fixedNow.getTime() - 24 * 60 * 60 * 1000);
    await prisma.inquiryRateLimit.create({
      data: {
        key: "a".repeat(64),
        windowStart: new Date(cutoff.getTime() - 900_000),
        expiresAt: new Date(cutoff.getTime() - 1),
        count: 10,
        updatedAt: fixedNow,
      },
    });
    await prisma.inquiryRateLimit.create({
      data: {
        key: "b".repeat(64),
        windowStart: fixedNow,
        expiresAt: new Date(fixedNow.getTime() + 900_000),
        count: 1,
        updatedAt: fixedNow,
      },
    });
    await rateLimitRepository.cleanupExpired(cutoff);
    expect(await prisma.inquiryRateLimit.findUnique({ where: { key: "a".repeat(64) } })).toBeNull();
    expect(
      await prisma.inquiryRateLimit.findUnique({ where: { key: "b".repeat(64) } }),
    ).not.toBeNull();
  });

  it("persists only an HMAC key, never the raw trusted IP", async () => {
    const productionDependencies = dependencies();
    productionDependencies.env = {
      NODE_ENV: "production",
      VERCEL: "1",
      RATE_LIMIT_SECRET: secret,
    };
    productionDependencies.resolveClientIdentifier = undefined;
    const response = await handleInquiryPost(
      request(validPayload, {
        headers: { "x-forwarded-for": "192.0.2.55" },
      }),
      productionDependencies,
    );
    expect(response.status).toBe(201);
    const rows = await prisma.inquiryRateLimit.findMany();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.key).toMatch(/^[a-f0-9]{64}$/);
    expect(JSON.stringify(rows)).not.toContain("192.0.2.55");
  });

  it("retains the dedicated test-database ownership guard", () => {
    expect(() => assertDedicatedTestDatabase(testDatabaseUrl, testDatabaseUrl)).toThrow(
      /same database/i,
    );
  });
});
