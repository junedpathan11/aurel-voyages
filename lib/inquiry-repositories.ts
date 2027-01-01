import "server-only";

import type { PrismaClient } from "@/generated/prisma/client";
import { InquiryStoreError } from "@/lib/inquiry-errors";
import type { InquiryInput } from "@/lib/inquiry-validation";
import {
  RateLimitStoreError,
  type InquiryRateLimitRepository,
  type RateLimitAttemptInput,
} from "@/lib/rate-limit";

/**
 * PostgreSQL inquiry repositories. The route injects these server-only
 * implementations; unit tests can inject small deterministic fakes instead.
 */
export class PostgresInquiryRateLimitRepository implements InquiryRateLimitRepository {
  constructor(private readonly client: PrismaClient) {}

  async consumeAttempt(input: RateLimitAttemptInput): Promise<number> {
    try {
      // One INSERT ... ON CONFLICT statement is atomic across serverless
      // instances. The window predicates protect against a mismatched row;
      // expiresAt and windowStart are never moved by later attempts.
      const rows = await this.client.$queryRaw<Array<{ count: number }>>`
        INSERT INTO "InquiryRateLimit"
          ("key", "windowStart", "count", "expiresAt", "updatedAt")
        VALUES
          (${input.key}, ${input.windowStart}, 1, ${input.expiresAt}, ${input.now})
        ON CONFLICT ("key") DO UPDATE SET
          "count" = "InquiryRateLimit"."count" + 1,
          "updatedAt" = ${input.now}
        WHERE "InquiryRateLimit"."windowStart" = ${input.windowStart}
          AND "InquiryRateLimit"."expiresAt" = ${input.expiresAt}
        RETURNING "count"
      `;
      if (rows.length !== 1) throw new RateLimitStoreError();
      const count = Number(rows[0]?.count);
      if (!Number.isSafeInteger(count) || count < 1) throw new RateLimitStoreError();
      return count;
    } catch (error) {
      if (error instanceof RateLimitStoreError) throw error;
      throw new RateLimitStoreError();
    }
  }

  async cleanupExpired(cutoff: Date): Promise<number> {
    try {
      const result = await this.client.inquiryRateLimit.deleteMany({
        where: { expiresAt: { lte: cutoff } },
      });
      return result.count;
    } catch {
      throw new RateLimitStoreError();
    }
  }
}

export class PostgresInquiryRepository {
  constructor(private readonly client: PrismaClient) {}

  async createInquiry(input: {
    name: string;
    email: string;
    interest?: string;
    message: string;
  }): Promise<void> {
    try {
      await this.client.conciergeInquiry.create({
        data: {
          name: input.name,
          email: input.email,
          interest: input.interest?.trim() ? input.interest.trim() : null,
          message: input.message,
          status: "RECEIVED",
        },
        // Do not return the saved personal record through the API boundary.
        select: { id: true },
      });
    } catch {
      throw new InquiryStoreError();
    }
  }
}

// Keep this import-time type check close to the persistence boundary: the
// Zod output and the database write intentionally share the same field shape.
export type InquiryRecordInput = Pick<
  InquiryInput,
  "name" | "email" | "interest" | "message"
>;
