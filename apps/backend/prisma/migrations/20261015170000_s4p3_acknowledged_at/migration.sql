-- S4.P3 (SUG-015): nomenclatura unica com o status ACKNOWLEDGED.
ALTER TABLE "PanicEvent" RENAME COLUMN "recognized_at" TO "acknowledged_at";
ALTER TABLE "PanicEvent" RENAME COLUMN "recognized_by_id" TO "acknowledged_by_id";

-- Compatibilidade temporaria para consultas SQL avulsas (relatorios); remover na S5.
-- Visao estreita: nao trava futuras alteracoes das demais colunas de "PanicEvent".
CREATE OR REPLACE VIEW "panic_event_recognized_compat" AS
  SELECT "id", "acknowledged_at" AS "recognized_at", "acknowledged_by_id" AS "recognized_by_id"
  FROM "PanicEvent";
