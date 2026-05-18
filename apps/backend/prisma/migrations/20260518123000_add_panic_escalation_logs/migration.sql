-- CreateTable
CREATE TABLE "PanicEscalationLog" (
    "id" TEXT NOT NULL,
    "panic_event_id" TEXT NOT NULL,
    "event_type" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "sla_seconds" INTEGER NOT NULL,
    "scheduled_for" TIMESTAMP(3) NOT NULL,
    "executed_at" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "details" JSONB,
    "error" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PanicEscalationLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PanicEscalationLog_panic_event_id_channel_stage_key" ON "PanicEscalationLog"("panic_event_id", "channel", "stage");

-- CreateIndex
CREATE INDEX "PanicEscalationLog_panic_event_id_idx" ON "PanicEscalationLog"("panic_event_id");

-- CreateIndex
CREATE INDEX "PanicEscalationLog_status_scheduled_for_idx" ON "PanicEscalationLog"("status", "scheduled_for");

-- AddForeignKey
ALTER TABLE "PanicEscalationLog" ADD CONSTRAINT "PanicEscalationLog_panic_event_id_fkey" FOREIGN KEY ("panic_event_id") REFERENCES "PanicEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;