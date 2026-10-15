-- S3.P5 (SUG-024): auditoria com origem da requisicao.
ALTER TABLE "AuditLog" ADD COLUMN "ip" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "user_agent" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "request_id" TEXT;

CREATE INDEX IF NOT EXISTS "AuditLog_request_id_idx" ON "AuditLog" ("request_id");
