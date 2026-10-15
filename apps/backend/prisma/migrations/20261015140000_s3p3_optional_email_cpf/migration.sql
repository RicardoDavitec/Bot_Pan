-- S3.P3 (SUG-012): e-mail e CPF opcionais. O indice UNIQUE do Postgres ja aceita varios NULL;
-- acrescenta unicidade sem diferenciar maiusculas e as regras de identificacao minima.
ALTER TABLE "User" ALTER COLUMN "email" DROP NOT NULL;
ALTER TABLE "User" ALTER COLUMN "cpf" DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "user_email_lower_uk" ON "User" (lower("email")) WHERE "email" IS NOT NULL;

ALTER TABLE "User" ADD CONSTRAINT "user_titular_cpf_ck" CHECK ("role" <> 'TITULAR' OR "cpf" IS NOT NULL);
ALTER TABLE "User" ADD CONSTRAINT "user_email_or_phone_ck" CHECK ("email" IS NOT NULL OR "phone" IS NOT NULL);
