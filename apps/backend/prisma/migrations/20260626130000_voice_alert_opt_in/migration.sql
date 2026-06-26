ALTER TABLE "EmergencyContact" ADD COLUMN IF NOT EXISTS "voice_alert_opt_in" BOOLEAN NOT NULL DEFAULT false;
