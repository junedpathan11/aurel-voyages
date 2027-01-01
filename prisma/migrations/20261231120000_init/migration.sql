-- Aurel Voyages M2 initial schema.
-- Written in Prisma-generated DDL style: quoted PascalCase identifiers,
-- TIMESTAMP(3) columns, enum types, unique indexes and foreign keys.
-- Domain CHECK constraints (marked below) supplement the Prisma schema,
-- which has no native CHECK syntax; they are part of this migration.

-- CreateEnum
CREATE TYPE "Region" AS ENUM ('Asia', 'Europe', 'Africa');

-- CreateEnum
CREATE TYPE "JourneyStyle" AS ENUM ('Culture', 'Coastal', 'Heritage', 'Wellness', 'Nature');

-- CreateEnum
CREATE TYPE "InquiryStatus" AS ENUM ('RECEIVED', 'REVIEWED', 'CLOSED');

-- CreateTable
CREATE TABLE "Destination" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "region" "Region" NOT NULL,
    "tagline" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "imageAlt" TEXT NOT NULL,
    "secondaryImage" TEXT,
    "secondaryImageAlt" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Destination_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Journey" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "destinationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "overview" TEXT NOT NULL,
    "durationDays" INTEGER NOT NULL,
    "nights" INTEGER NOT NULL,
    "style" "JourneyStyle" NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "featuredMetadata" TEXT,
    "image" TEXT NOT NULL,
    "imageAlt" TEXT NOT NULL,
    "galleryImages" JSONB NOT NULL DEFAULT '[]',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Journey_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "Journey_durationDays_positive" CHECK ("durationDays" >= 1),
    CONSTRAINT "Journey_nights_within_duration" CHECK ("nights" >= 0 AND "nights" < "durationDays")
);

-- CreateTable
CREATE TABLE "ItineraryItem" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image" TEXT,
    "imageAlt" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ItineraryItem_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ItineraryItem_dayNumber_positive" CHECK ("dayNumber" >= 1)
);

-- CreateTable
CREATE TABLE "ConciergeInquiry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "interest" TEXT,
    "message" TEXT NOT NULL,
    "status" "InquiryStatus" NOT NULL DEFAULT 'RECEIVED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConciergeInquiry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InquiryRateLimit" (
    "key" TEXT NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "InquiryRateLimit_pkey" PRIMARY KEY ("key"),
    CONSTRAINT "InquiryRateLimit_count_nonnegative" CHECK ("count" >= 0)
);

-- CreateIndex
CREATE UNIQUE INDEX "Destination_slug_key" ON "Destination"("slug");

-- CreateIndex
CREATE INDEX "Destination_region_idx" ON "Destination"("region");

-- CreateIndex
CREATE INDEX "Destination_sortOrder_idx" ON "Destination"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "Journey_slug_key" ON "Journey"("slug");

-- CreateIndex
CREATE INDEX "Journey_destinationId_idx" ON "Journey"("destinationId");

-- CreateIndex
CREATE INDEX "Journey_style_idx" ON "Journey"("style");

-- CreateIndex
CREATE INDEX "Journey_featured_idx" ON "Journey"("featured");

-- CreateIndex
CREATE INDEX "Journey_sortOrder_idx" ON "Journey"("sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "ItineraryItem_journeyId_dayNumber_key" ON "ItineraryItem"("journeyId", "dayNumber");

-- CreateIndex
CREATE INDEX "ItineraryItem_journeyId_dayNumber_idx" ON "ItineraryItem"("journeyId", "dayNumber");

-- CreateIndex
CREATE INDEX "ConciergeInquiry_status_createdAt_idx" ON "ConciergeInquiry"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ConciergeInquiry_email_idx" ON "ConciergeInquiry"("email");

-- CreateIndex
CREATE INDEX "InquiryRateLimit_expiresAt_idx" ON "InquiryRateLimit"("expiresAt");

-- AddForeignKey
ALTER TABLE "Journey" ADD CONSTRAINT "Journey_destinationId_fkey" FOREIGN KEY ("destinationId") REFERENCES "Destination"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryItem" ADD CONSTRAINT "ItineraryItem_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;
