-- S0.P5 (SUG-036): busca de contato estendida ao SIGS por checkbox do titular.
-- Flag por usuario + origem da busca no log (LOCAL = base Bot_Pan, SIGS = cadastro saude).

ALTER TABLE "User" ADD COLUMN "sigs_search_enabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "ContactSearchLog" ADD COLUMN "source" TEXT NOT NULL DEFAULT 'LOCAL';
