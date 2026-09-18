-- RF4: matrícula SIGS no titular (obrigatória para HEALTH/BOTH)
ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "sigs_matricula" TEXT;
