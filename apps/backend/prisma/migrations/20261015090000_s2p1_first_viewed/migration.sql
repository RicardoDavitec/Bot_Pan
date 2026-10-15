-- S2.P1 (SUG-025): visualizar != reconhecer. Visualizacao em colunas proprias; quem reconheceu fica gravado.
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "first_viewed_at" TIMESTAMP(3);
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "first_viewed_by_id" TEXT;
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "recognized_by_id" TEXT;

-- Historico: a leitura antiga marcava ACKNOWLEDGED; a primeira leitura vira firstViewedAt.
UPDATE "PanicEvent" e
SET "first_viewed_at" = r.first_read, "first_viewed_by_id" = r.contact_user_id
FROM (
  SELECT DISTINCT ON (panic_event_id) panic_event_id, contact_user_id, read_at AS first_read
  FROM "PanicEventReadReceipt"
  ORDER BY panic_event_id, read_at ASC
) r
WHERE r.panic_event_id = e.id AND e."first_viewed_at" IS NULL;
