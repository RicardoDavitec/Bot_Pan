-- S4.P6 (SUG-018, decisao PO 15/10/2026): cuidador vinculado aciona SAUDE e PANICO em nome do titular.
-- "user_id" continua sendo a vitima; "triggered_by_*" registra quem apertou.
ALTER TABLE "PanicEvent" ADD COLUMN "triggered_by_user_id" TEXT;
ALTER TABLE "PanicEvent" ADD COLUMN "triggered_by_role" "UserRole";

ALTER TABLE "PanicEvent" ADD CONSTRAINT "PanicEvent_triggered_by_user_id_fkey"
  FOREIGN KEY ("triggered_by_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "PanicEvent_triggered_by_user_id_idx" ON "PanicEvent" ("triggered_by_user_id");

-- Historico: antes de S4.P6 so o proprio dono acionava.
UPDATE "PanicEvent" e SET "triggered_by_user_id" = e."user_id", "triggered_by_role" = u."role"
  FROM "User" u WHERE u."id" = e."user_id" AND e."triggered_by_user_id" IS NULL;
