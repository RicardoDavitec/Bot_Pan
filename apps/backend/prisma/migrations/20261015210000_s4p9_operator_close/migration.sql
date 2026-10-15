-- S4.P9 (decisao PO 15/10/2026): operador encerra o evento apos tentativa frustrada com o grupo, contato
-- efetivo ou inatividade; o grupo e avisado por SMS e e-mail.
CREATE TYPE "OperatorCloseReason" AS ENUM ('TENTATIVA_FRUSTRADA', 'CONTATO_EFETIVO', 'INATIVIDADE');
CREATE TYPE "ContactAttemptOutcome" AS ENUM ('ATENDEU', 'NAO_ATENDEU');

ALTER TABLE "PanicEvent" ADD COLUMN "closed_by_id" TEXT;
ALTER TABLE "PanicEvent" ADD COLUMN "close_reason" "OperatorCloseReason";
ALTER TABLE "PanicEvent" ADD COLUMN "close_note" TEXT;
ALTER TABLE "PanicEvent" ADD COLUMN "close_notified_at" TIMESTAMP(3);

CREATE TABLE "panic_event_contact_attempt" (
  "id" TEXT NOT NULL,
  "panic_event_id" TEXT NOT NULL,
  "operator_id" TEXT NOT NULL,
  "target_user_id" TEXT NOT NULL,
  "target_role" TEXT NOT NULL,
  "channel" TEXT NOT NULL DEFAULT 'TELEFONE',
  "outcome" "ContactAttemptOutcome" NOT NULL,
  "note" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "panic_event_contact_attempt_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "panic_event_contact_attempt_panic_event_id_created_at_idx"
  ON "panic_event_contact_attempt" ("panic_event_id", "created_at");

ALTER TABLE "panic_event_contact_attempt" ADD CONSTRAINT "panic_event_contact_attempt_panic_event_id_fkey"
  FOREIGN KEY ("panic_event_id") REFERENCES "PanicEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
