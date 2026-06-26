-- Horarios por titular HEALTH e turno pernoite (9.3.i-n)
ALTER TABLE "CaregiverScheduleSlot" ADD COLUMN IF NOT EXISTS "health_user_id" TEXT;
ALTER TABLE "CaregiverScheduleSlot" ADD COLUMN IF NOT EXISTS "is_overnight" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "CaregiverScheduleSlot" DROP CONSTRAINT IF EXISTS "CaregiverScheduleSlot_caregiver_profile_id_day_of_week_period_key";

CREATE UNIQUE INDEX IF NOT EXISTS "CaregiverScheduleSlot_caregiver_health_day_period_key"
  ON "CaregiverScheduleSlot" ("caregiver_profile_id", "health_user_id", "day_of_week", "period");

CREATE INDEX IF NOT EXISTS "CaregiverScheduleSlot_health_user_id_idx"
  ON "CaregiverScheduleSlot" ("health_user_id");

ALTER TABLE "CaregiverScheduleSlot"
  ADD CONSTRAINT "CaregiverScheduleSlot_health_user_id_fkey"
  FOREIGN KEY ("health_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
