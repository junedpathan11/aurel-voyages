import { prisma } from "@/lib/data";
import { handleInquiryPost } from "@/lib/inquiry-handler";
import {
  PostgresInquiryRateLimitRepository,
  PostgresInquiryRepository,
} from "@/lib/inquiry-repositories";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

const rateLimitRepository = new PostgresInquiryRateLimitRepository(prisma);
const inquiryRepository = new PostgresInquiryRepository(prisma);

export async function POST(request: Request): Promise<Response> {
  return handleInquiryPost(request, {
    now: () => new Date(),
    env: process.env,
    rateLimitRepository,
    inquiryRepository,
  });
}
