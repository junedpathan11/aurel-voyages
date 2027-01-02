-- M4.5A additive editorial content (owner-approved single non-destructive migration).
-- Adds JSONB columns only: no existing rows, identifiers, relations or constraints
-- are altered. Every statement is idempotent (IF NOT EXISTS) so the committed
-- test-database bootstrap can safely re-apply it to an already-owned database.

ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "travelSeasons" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "highlights" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Destination" ADD COLUMN IF NOT EXISTS "signatureExperiences" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Journey" ADD COLUMN IF NOT EXISTS "characteristics" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Journey" ADD COLUMN IF NOT EXISTS "illustrativeStays" JSONB NOT NULL DEFAULT '[]';
