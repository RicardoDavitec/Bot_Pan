-- S3.P2 (SUG-007): conta nasce PENDING; trilha de aprovacao.
ALTER TABLE "User" ALTER COLUMN "account_status" SET DEFAULT 'PENDING';

ALTER TABLE "User" ADD COLUMN "approved_by_id" TEXT;
ALTER TABLE "User" ADD COLUMN "approved_at" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "rejected_reason" TEXT;

ALTER TABLE "User" ADD CONSTRAINT "User_approved_by_id_fkey"
  FOREIGN KEY ("approved_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Legado: a ultima aprovacao registrada em AuditLog (APPROVE_USER) vira approved_by/approved_at.
UPDATE "User" u
SET "approved_by_id" = a."user_id", "approved_at" = a."created_at"
FROM (
  SELECT DISTINCT ON ("entity_id") "entity_id", "user_id", "created_at"
  FROM "AuditLog"
  WHERE "action" = 'APPROVE_USER' AND "entity_id" IS NOT NULL
  ORDER BY "entity_id", "created_at" DESC
) a
WHERE u."id" = a."entity_id" AND u."account_status" = 'ACTIVE';
