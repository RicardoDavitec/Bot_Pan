-- AlterTable
ALTER TABLE "PanicNotificationLog"
ADD COLUMN "expo_ticket_id" TEXT,
ADD COLUMN "receipt_status" TEXT,
ADD COLUMN "receipt_details" JSONB,
ADD COLUMN "receipt_checked_at" TIMESTAMP(3);