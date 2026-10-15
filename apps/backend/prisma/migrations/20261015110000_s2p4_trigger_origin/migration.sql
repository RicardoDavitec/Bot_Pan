-- S2.P4 (SUG-031): origem do acionamento imutavel. Campos de topo seguem como posicao corrente.
ALTER TABLE "PanicEvent"
  ADD COLUMN IF NOT EXISTS "trigger_latitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "trigger_longitude" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "trigger_accuracy_m" DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS "trigger_captured_at" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "trigger_address_street" TEXT,
  ADD COLUMN IF NOT EXISTS "trigger_address_neighborhood" TEXT,
  ADD COLUMN IF NOT EXISTS "trigger_address_city" TEXT,
  ADD COLUMN IF NOT EXISTS "trigger_address_state" TEXT;

-- Rastro corrompido por `{ push: [...] }` em coluna Json (gravava o objeto em vez de anexar).
UPDATE "PanicEvent" SET "location_trail" = "location_trail"->'push'
WHERE jsonb_typeof("location_trail") = 'object' AND jsonb_typeof("location_trail"->'push') = 'array';

-- Sem atualizacao de posicao: o topo ainda e a origem.
UPDATE "PanicEvent" SET
  "trigger_latitude" = "latitude",
  "trigger_longitude" = "longitude",
  "trigger_accuracy_m" = "accuracy_m",
  "trigger_captured_at" = "captured_at",
  "trigger_address_street" = "address_street",
  "trigger_address_neighborhood" = "address_neighborhood",
  "trigger_address_city" = "address_city",
  "trigger_address_state" = "address_state"
WHERE "trigger_latitude" IS NULL AND "sub_event" = 0;

-- Rastreados: origem so a partir da auditoria de criacao; sem prova, fica NULL (nao inventar).
UPDATE "PanicEvent" e SET
  "trigger_latitude" = (a."metadata"->>'latitude')::double precision,
  "trigger_longitude" = (a."metadata"->>'longitude')::double precision,
  "trigger_captured_at" = e."created_at"
FROM (
  SELECT DISTINCT ON ("entity_id") "entity_id", "metadata"
  FROM "AuditLog"
  WHERE "action" IN ('panic_event_created', 'health_event_created') AND "metadata" ? 'latitude'
  ORDER BY "entity_id", "created_at"
) a
WHERE a."entity_id" = e."id" AND e."trigger_latitude" IS NULL;
