-- S1.P1 (SUG-001): relogio do aparelho nunca recusa socorro; guarda o valor bruto e o desvio.
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "captured_at_device_raw" TIMESTAMP(3);
ALTER TABLE "PanicEvent" ADD COLUMN IF NOT EXISTS "clock_skew_s" INTEGER;
