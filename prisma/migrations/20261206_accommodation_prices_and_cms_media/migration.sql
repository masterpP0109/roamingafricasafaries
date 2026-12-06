-- Add structured pricing columns to Accommodation & AccommodationRoom, plus MediaBlob storage for CMS uploads
ALTER TABLE "Accommodation" ADD COLUMN IF NOT EXISTS "startingPriceCents" INTEGER;
ALTER TABLE "Accommodation" ADD COLUMN IF NOT EXISTS "priceUnitLabel" TEXT;
ALTER TABLE "Accommodation" ADD COLUMN IF NOT EXISTS "priceSourceUrl" TEXT;

ALTER TABLE "AccommodationRoom" ADD COLUMN IF NOT EXISTS "priceCents" INTEGER;

CREATE TABLE IF NOT EXISTS "MediaBlob" (
  "id" TEXT NOT NULL,
  "filename" TEXT NOT NULL,
  "mimeType" TEXT NOT NULL,
  "sizeBytes" INTEGER NOT NULL,
  "data" BYTEA NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "MediaBlob_pkey" PRIMARY KEY ("id")
);
