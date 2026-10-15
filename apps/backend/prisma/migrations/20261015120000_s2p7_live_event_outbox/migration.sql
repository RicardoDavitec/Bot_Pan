-- S2.P7 (SUG-009): barramento SSE entre replicas; id = Last-Event-ID global. Retencao curta (worker purga).
CREATE TABLE IF NOT EXISTS "live_event_outbox" (
  "id" BIGSERIAL PRIMARY KEY,
  "origin" TEXT NOT NULL,
  "payload" JSONB NOT NULL,
  "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "live_event_outbox_created_at_idx" ON "live_event_outbox" ("created_at");
