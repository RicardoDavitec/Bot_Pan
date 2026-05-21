ALTER TABLE "PanicEvent"
ADD COLUMN IF NOT EXISTS "location_trail" JSONB;
