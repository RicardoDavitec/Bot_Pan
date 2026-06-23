-- Backfill telefone ausente a partir do usuario vinculado
UPDATE "EmergencyContact" ec
SET "phone" = u."phone"
FROM "User" u
WHERE ec."contact_user_id" = u."id"
  AND (ec."phone" IS NULL OR ec."phone" = '')
  AND u."phone" IS NOT NULL
  AND u."phone" <> '';

-- Placeholder temporario para registros legados sem telefone resolvivel
UPDATE "EmergencyContact"
SET "phone" = '0000000000'
WHERE "phone" IS NULL OR "phone" = '';

ALTER TABLE "EmergencyContact" ALTER COLUMN "phone" SET NOT NULL;
