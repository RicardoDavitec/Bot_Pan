-- S3.P4 (SUG-022/023): consentimento e marcos de retencao/anonimizacao.
ALTER TABLE "User" ADD COLUMN "consent_version" TEXT;
ALTER TABLE "User" ADD COLUMN "consent_at" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "consent_ip" TEXT;
ALTER TABLE "User" ADD COLUMN "data_retention_until" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "anonymized_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "ContactSearchLog_created_at_idx" ON "ContactSearchLog" ("created_at");
