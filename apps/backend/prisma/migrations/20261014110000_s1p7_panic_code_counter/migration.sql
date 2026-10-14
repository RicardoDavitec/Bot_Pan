-- S1.P7 (SUG-030): sequencia atomica do codigo publico por dia (AAMMDD), imune a TOCTOU e a expurgo.
CREATE TABLE IF NOT EXISTS "panic_code_counter" (
    "prefix" CHAR(6) NOT NULL,
    "seq" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "panic_code_counter_pkey" PRIMARY KEY ("prefix")
);

-- Semente: continua de onde os codigos ja emitidos pararam (o dia do deploy nao colide).
INSERT INTO "panic_code_counter" ("prefix", "seq")
SELECT LEFT("public_code", 6), MAX(SUBSTRING("public_code", 7, 4)::INTEGER)
FROM "PanicEvent"
WHERE "public_code" ~ '^[0-9]{11}$'
GROUP BY LEFT("public_code", 6)
ON CONFLICT ("prefix") DO UPDATE SET "seq" = GREATEST("panic_code_counter"."seq", EXCLUDED."seq");
