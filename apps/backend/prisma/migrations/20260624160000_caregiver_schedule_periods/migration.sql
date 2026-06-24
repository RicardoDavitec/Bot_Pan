-- CreateEnum
CREATE TYPE "CaregiverWorkPeriod" AS ENUM ('MORNING', 'AFTERNOON', 'EVENING');

-- AlterTable
ALTER TABLE "CaregiverScheduleSlot" ADD COLUMN "period" "CaregiverWorkPeriod" NOT NULL DEFAULT 'MORNING';

-- CreateIndex
CREATE UNIQUE INDEX "CaregiverScheduleSlot_caregiver_profile_id_day_of_week_peri_key" ON "CaregiverScheduleSlot"("caregiver_profile_id", "day_of_week", "period");
