-- F2.S140.P4 / RN-045: opt-in auditado do titular ao chat em CAMOUFLAGE
ALTER TABLE "panic_events"
  ADD COLUMN IF NOT EXISTS "titular_camouflage_chat_opt_in_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "titular_camouflage_chat_opt_in_version" TEXT;
