-- S4.P4 (SUG-017): Station.service passa de texto livre a enum.
CREATE TYPE "StationService" AS ENUM ('PANIC', 'HEALTH', 'ADMINISTRATIVE');

UPDATE "Station" SET "service" = upper(trim("service"));
UPDATE "Station" SET "service" = 'PANIC' WHERE "service" NOT IN ('PANIC', 'HEALTH', 'ADMINISTRATIVE');

ALTER TABLE "Station" ALTER COLUMN "service" DROP DEFAULT;
ALTER TABLE "Station" ALTER COLUMN "service" TYPE "StationService" USING ("service"::"StationService");
ALTER TABLE "Station" ALTER COLUMN "service" SET DEFAULT 'PANIC';
