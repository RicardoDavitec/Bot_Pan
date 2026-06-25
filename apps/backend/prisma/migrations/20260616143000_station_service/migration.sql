-- AlterTable
ALTER TABLE "Station" ADD COLUMN "service" TEXT NOT NULL DEFAULT 'PANIC';

-- CreateIndex
CREATE INDEX "Station_active_service_idx" ON "Station"("active", "service");
