-- PF0.P1 — modelo de perfis opção B (base de teste descartável; dados legados de vínculo/token não migram)

-- Reparo de drift: colunas/tabela criadas por `db push` no servidor e ausentes do histórico.
-- Idempotente: no VM067 não altera nada; em base nova recria o que falta.
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "account_status" TEXT NOT NULL DEFAULT 'ACTIVE';
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "samu_attendance_id" TEXT;
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "samu_protocol" TEXT;
CREATE TABLE IF NOT EXISTS "PanicEventAcknowledge" (
    "id" TEXT NOT NULL,
    "panic_event_id" TEXT NOT NULL,
    "contact_user_id" TEXT NOT NULL,
    "acknowledged_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACKNOWLEDGED',
    "response_time_s" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PanicEventAcknowledge_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "PanicEventAcknowledge_panic_event_id_idx" ON "PanicEventAcknowledge"("panic_event_id");
CREATE INDEX IF NOT EXISTS "PanicEventAcknowledge_contact_user_id_idx" ON "PanicEventAcknowledge"("contact_user_id");
CREATE UNIQUE INDEX IF NOT EXISTS "PanicEventAcknowledge_panic_event_id_contact_user_id_key" ON "PanicEventAcknowledge"("panic_event_id", "contact_user_id");
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'PanicEventAcknowledge_panic_event_id_fkey') THEN
    ALTER TABLE "PanicEventAcknowledge" ADD CONSTRAINT "PanicEventAcknowledge_panic_event_id_fkey"
      FOREIGN KEY ("panic_event_id") REFERENCES "PanicEvent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;
DROP INDEX IF EXISTS "CaregiverScheduleSlot_caregiver_profile_id_day_of_week_peri_key";
DROP INDEX IF EXISTS "Station_active_service_idx";
ALTER INDEX IF EXISTS "CaregiverScheduleSlot_caregiver_health_day_period_key" RENAME TO "CaregiverScheduleSlot_caregiver_profile_id_health_user_id_d_key";
ALTER INDEX IF EXISTS "PanicEscalationLog_panic_event_id_channel_stage_target_contact_" RENAME TO "PanicEscalationLog_panic_event_id_channel_stage_target_cont_key";
ALTER INDEX IF EXISTS "PanicEventRoomMessage_panic_event_id_pair_low_user_id_pair_high" RENAME TO "PanicEventRoomMessage_panic_event_id_pair_low_user_id_pair__idx";

-- View manual de DBeaver (scripts/postgresql/user_perfil_view.sql) depende das colunas trocadas abaixo.
DROP VIEW IF EXISTS user_perfil;

DELETE FROM "DeviceToken";
DELETE FROM "EmergencyContact";
UPDATE "User" SET "registration_source" = 'SELF_REGISTERED' WHERE "registration_source"::text = 'INVITED';

-- CreateEnum
DO $$ BEGIN CREATE TYPE "UserRole" AS ENUM ('TITULAR', 'CONTATO', 'CUIDADOR', 'OPERADOR', 'ADMIN_MASTER'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN CREATE TYPE "UserService" AS ENUM ('PANIC', 'HEALTH', 'BOTH'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN CREATE TYPE "AccountStatus" AS ENUM ('PENDING', 'ACTIVE', 'REJECTED', 'INACTIVE'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN CREATE TYPE "ContactLinkStatus" AS ENUM ('PENDENTE', 'ATIVO', 'ENCERRADO'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN CREATE TYPE "ContactLinkEndedBy" AS ENUM ('CONTATO', 'TITULAR', 'OPERADOR', 'SISTEMA'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- CreateEnum
DO $$ BEGIN CREATE TYPE "VerificationPurpose" AS ENUM ('PASSWORD_RESET', 'ACCOUNT_REACTIVATION'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- AlterEnum (sem BEGIN/COMMIT: a migration inteira fica numa transação só)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'RegistrationSource' AND e.enumlabel = 'INVITED'
  ) THEN
    CREATE TYPE "RegistrationSource_new" AS ENUM ('ASSISTED_PANEL', 'OPEN_APP', 'SELF_REGISTERED');
    ALTER TABLE "User" ALTER COLUMN "registration_source" DROP DEFAULT;
    ALTER TABLE "User" ALTER COLUMN "registration_source" TYPE "RegistrationSource_new" USING ("registration_source"::text::"RegistrationSource_new");
    ALTER TYPE "RegistrationSource" RENAME TO "RegistrationSource_old";
    ALTER TYPE "RegistrationSource_new" RENAME TO "RegistrationSource";
    DROP TYPE "RegistrationSource_old";
    ALTER TABLE "User" ALTER COLUMN "registration_source" SET DEFAULT 'OPEN_APP';
  END IF;
END $$;

-- DropForeignKey
ALTER TABLE "EmergencyContact" DROP CONSTRAINT "EmergencyContact_contact_user_id_fkey";

-- DropIndex
DROP INDEX "EmergencyContact_contact_user_id_left_at_idx";

-- DropIndex
DROP INDEX "DeviceToken_owner_type_owner_id_idx";

-- DropIndex
DROP INDEX "DeviceToken_owner_type_owner_id_token_key";

-- AlterTable (User): converte papéis antigos antes de trocar os tipos
ALTER TABLE "User"
ADD COLUMN     "contact" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "password_changed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "signup_justification" TEXT,
ADD COLUMN     "role_new" "UserRole",
ADD COLUMN     "service_new" "UserService",
ADD COLUMN     "account_status_new" "AccountStatus";

UPDATE "User" SET
  "role_new" = CASE
    WHEN "role" = 'ADMIN_MASTER' THEN 'ADMIN_MASTER'::"UserRole"
    WHEN "role" = 'ADMIN' THEN 'OPERADOR'::"UserRole"
    WHEN "role" = 'CUIDADOR' THEN 'CUIDADOR'::"UserRole"
    WHEN "support_only" THEN 'CONTATO'::"UserRole"
    ELSE 'TITULAR'::"UserRole" END,
  "contact" = "support_only" AND "role" = 'USER',
  "account_status_new" = CASE
    WHEN NOT "active" THEN 'INACTIVE'::"AccountStatus"
    WHEN "account_status" IN ('PENDING','ACTIVE','REJECTED') THEN "account_status"::"AccountStatus"
    ELSE 'ACTIVE'::"AccountStatus" END;

UPDATE "User" SET "service_new" = CASE
    WHEN "service" IN ('PANIC','HEALTH','BOTH') THEN "service"::"UserService"
    WHEN "role" = 'ADMIN' AND "support_only" THEN 'HEALTH'::"UserService"
    ELSE 'PANIC'::"UserService" END
  WHERE "role_new" IN ('TITULAR','OPERADOR');

ALTER TABLE "User"
DROP COLUMN "active",
DROP COLUMN "support_only",
DROP COLUMN "role",
DROP COLUMN "account_status",
DROP COLUMN "service";

ALTER TABLE "User" RENAME COLUMN "role_new" TO "role";
ALTER TABLE "User" RENAME COLUMN "service_new" TO "service";
ALTER TABLE "User" RENAME COLUMN "account_status_new" TO "account_status";
ALTER TABLE "User" ALTER COLUMN "role" SET NOT NULL, ALTER COLUMN "role" SET DEFAULT 'TITULAR';
ALTER TABLE "User" ALTER COLUMN "account_status" SET NOT NULL, ALTER COLUMN "account_status" SET DEFAULT 'ACTIVE';

-- AlterTable
ALTER TABLE "CaregiverProfile" DROP COLUMN "active";

-- AlterTable
ALTER TABLE "AppRelease" DROP COLUMN "target_audience",
ADD COLUMN     "audience_contacts" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "audience_roles" "UserRole"[];

-- AlterTable
ALTER TABLE "EmergencyContact" DROP COLUMN "cpf",
DROP COLUMN "email",
DROP COLUMN "leave_justification",
DROP COLUMN "left_at",
DROP COLUMN "name",
DROP COLUMN "phone",
ADD COLUMN     "accepted_at" TIMESTAMP(3),
ADD COLUMN     "display_name" TEXT,
ADD COLUMN     "end_reason" TEXT,
ADD COLUMN     "ended_at" TIMESTAMP(3),
ADD COLUMN     "ended_by" "ContactLinkEndedBy",
ADD COLUMN     "invited_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "status" "ContactLinkStatus" NOT NULL DEFAULT 'PENDENTE',
ALTER COLUMN "contact_user_id" SET NOT NULL;

-- AlterTable
ALTER TABLE "DeviceToken" DROP COLUMN "owner_id",
DROP COLUMN "owner_type",
ADD COLUMN     "user_id" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "AppReleaseDownload" (
    "id" TEXT NOT NULL,
    "release_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "variant" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "build_number" INTEGER NOT NULL,
    "channel" TEXT NOT NULL,
    "ip" TEXT,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AppReleaseDownload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactInvite" (
    "id" TEXT NOT NULL,
    "owner_user_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "cpf" TEXT,
    "display_name" TEXT,
    "code" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "consumed_at" TIMESTAMP(3),
    "link_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactInvite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactSearchLog" (
    "id" TEXT NOT NULL,
    "owner_user_id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "result_count" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactSearchLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationCode" (
    "id" TEXT NOT NULL,
    "purpose" "VerificationPurpose" NOT NULL,
    "user_id" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AppReleaseDownload_release_id_created_at_idx" ON "AppReleaseDownload"("release_id", "created_at");

-- CreateIndex
CREATE INDEX "AppReleaseDownload_user_id_created_at_idx" ON "AppReleaseDownload"("user_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "ContactInvite_code_key" ON "ContactInvite"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ContactInvite_link_id_key" ON "ContactInvite"("link_id");

-- CreateIndex
CREATE INDEX "ContactInvite_owner_user_id_consumed_at_idx" ON "ContactInvite"("owner_user_id", "consumed_at");

-- CreateIndex
CREATE INDEX "ContactInvite_phone_idx" ON "ContactInvite"("phone");

-- CreateIndex
CREATE INDEX "ContactSearchLog_owner_user_id_created_at_idx" ON "ContactSearchLog"("owner_user_id", "created_at");

-- CreateIndex
CREATE INDEX "VerificationCode_user_id_purpose_created_at_idx" ON "VerificationCode"("user_id", "purpose", "created_at");

-- CreateIndex
CREATE INDEX "EmergencyContact_contact_user_id_status_idx" ON "EmergencyContact"("contact_user_id", "status");

-- CreateIndex
CREATE INDEX "EmergencyContact_user_id_status_idx" ON "EmergencyContact"("user_id", "status");

-- CreateIndex
CREATE INDEX "DeviceToken_user_id_idx" ON "DeviceToken"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "DeviceToken_user_id_token_key" ON "DeviceToken"("user_id", "token");

-- AddForeignKey
ALTER TABLE "AppReleaseDownload" ADD CONSTRAINT "AppReleaseDownload_release_id_fkey" FOREIGN KEY ("release_id") REFERENCES "AppRelease"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AppReleaseDownload" ADD CONSTRAINT "AppReleaseDownload_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "EmergencyContact_contact_user_id_fkey" FOREIGN KEY ("contact_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactInvite" ADD CONSTRAINT "ContactInvite_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactInvite" ADD CONSTRAINT "ContactInvite_link_id_fkey" FOREIGN KEY ("link_id") REFERENCES "EmergencyContact"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactSearchLog" ADD CONSTRAINT "ContactSearchLog_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationCode" ADD CONSTRAINT "VerificationCode_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeviceToken" ADD CONSTRAINT "DeviceToken_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Restrições de perfil
ALTER TABLE "User" ADD CONSTRAINT "user_role_service_ck" CHECK (
  ("role" IN ('TITULAR','OPERADOR') AND "service" IS NOT NULL)
  OR ("role" IN ('CONTATO','CUIDADOR','ADMIN_MASTER') AND "service" IS NULL)
);
ALTER TABLE "User" ADD CONSTRAINT "user_contato_contact_ck" CHECK ("role" <> 'CONTATO' OR "contact" = true);

-- Vínculo de contato
CREATE UNIQUE INDEX "emergency_contact_open_uq" ON "EmergencyContact"("user_id", "contact_user_id")
  WHERE "status" IN ('PENDENTE','ATIVO');
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "emergency_contact_not_self_ck" CHECK ("user_id" <> "contact_user_id");

-- Busca de contato por nome (PF3.P1)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE OR REPLACE FUNCTION f_unaccent_lower(text) RETURNS text
  LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT AS
$$ SELECT translate(lower($1),
  'áàâãäåéèêëíìîïóòôõöúùûüçñ',
  'aaaaaaeeeeiiiiooooouuuucn') $$;
CREATE INDEX "user_name_trgm_idx" ON "User" USING gin (f_unaccent_lower("name") gin_trgm_ops);

-- Recria a view de DBeaver com o modelo novo.
CREATE OR REPLACE VIEW user_perfil AS
SELECT
  u.id,
  u.email,
  u.name,
  u.role,
  u.service,
  u.contact,
  u.account_status,
  u.sigs_matricula,
  u.cep,
  u.street,
  u.number,
  u.city,
  u.state,
  CASE
    WHEN u.role = 'ADMIN_MASTER' THEN 'Admin MASTER'
    WHEN u.role = 'OPERADOR' AND u.service = 'BOTH' THEN 'Operador pânico & saúde'
    WHEN u.role = 'OPERADOR' AND u.service = 'HEALTH' THEN 'Operador saúde'
    WHEN u.role = 'OPERADOR' THEN 'Operador pânico'
    WHEN u.role = 'CUIDADOR' THEN 'Cuidador'
    WHEN u.role = 'CONTATO' THEN 'Contato'
    WHEN u.service = 'HEALTH' THEN 'Usuário saúde'
    WHEN u.service = 'BOTH' THEN 'Usuário pânico & saúde'
    ELSE 'Usuário pânico'
  END AS perfil_ui
FROM "User" u;
