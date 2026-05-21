-- AlterTable
ALTER TABLE "PanicEvent"
ADD COLUMN "sub_event" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "recognized_at" TIMESTAMP(3),
ADD COLUMN "closed_at" TIMESTAMP(3),
ADD COLUMN "incident_severity" TEXT,
ADD COLUMN "assistance_type" TEXT,
ADD COLUMN "incident_outcome" TEXT,
ADD COLUMN "assistance_notes" TEXT;
