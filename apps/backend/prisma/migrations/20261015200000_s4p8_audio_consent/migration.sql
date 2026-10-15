-- S4.P8 (RN-014, decisao PO 15/10/2026): consentimento especifico para gravar audio no alerta.
ALTER TABLE "User" ADD COLUMN "audio_consent_version" TEXT;
ALTER TABLE "User" ADD COLUMN "audio_consent_at" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "audio_consent_ip" TEXT;
ALTER TABLE "User" ADD COLUMN "audio_consent_revoked_at" TIMESTAMP(3);
