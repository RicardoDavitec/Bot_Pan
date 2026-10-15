-- S2.P3 (SUG-027): eixo da integracao SAMU separado do status de atendimento.
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "samu_status" TEXT;

UPDATE "PanicEvent" SET "samu_status" = 'IMPORTED'
WHERE "samu_status" IS NULL AND ("status" = 'IMPORTADO' OR "samu_protocol" IS NOT NULL);

-- IMPORTADO deixa de ser status de atendimento: aberto vira ACKNOWLEDGED, encerrado vira CLOSED.
UPDATE "PanicEvent"
SET "status" = CASE WHEN "closed_at" IS NULL THEN 'ACKNOWLEDGED' ELSE 'CLOSED' END,
    "recognized_at" = COALESCE("recognized_at", "created_at")
WHERE "status" = 'IMPORTADO';
