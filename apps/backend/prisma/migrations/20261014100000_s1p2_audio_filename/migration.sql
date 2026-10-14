-- S1.P2 (SUG-002): audio de emergencia so por endpoint autenticado.
-- Guarda o nome do arquivo e troca a URL publica (/uploads/panic-audio/...) pelo caminho da API.
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "audio_filename" TEXT;

UPDATE "PanicEvent"
SET "audio_filename" = regexp_replace("audio_url", '^.*/uploads/panic-audio/', ''),
    "audio_url" = '/panic-events/' || "id" || '/audio'
WHERE "audio_url" LIKE '%/uploads/panic-audio/%';
