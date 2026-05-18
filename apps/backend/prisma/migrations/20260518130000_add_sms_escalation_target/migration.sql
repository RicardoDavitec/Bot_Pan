-- AlterTable
ALTER TABLE "PanicEscalationLog"
ADD COLUMN "target_contact_id" TEXT,
ADD COLUMN "target_phone" TEXT;

-- DropIndex
DROP INDEX IF EXISTS "PanicEscalationLog_panic_event_id_channel_stage_key";

-- CreateIndex
CREATE UNIQUE INDEX "PanicEscalationLog_panic_event_id_channel_stage_target_contact_id_key" ON "PanicEscalationLog"("panic_event_id", "channel", "stage", "target_contact_id");