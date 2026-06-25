-- CreateEnum
CREATE TYPE "StationKind" AS ENUM ('FIXED', 'MOBILE');

-- CreateTable
CREATE TABLE "Station" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "kind" "StationKind" NOT NULL DEFAULT 'FIXED',
    "description" TEXT,
    "contact_name" TEXT,
    "contact_phone" TEXT,
    "contact_email" TEXT,
    "schedule_notes" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "accuracy_m" DOUBLE PRECISION,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "tracker_user_id" TEXT,
    "last_position_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Station_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StationPosition" (
    "id" TEXT NOT NULL,
    "station_id" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracy_m" DOUBLE PRECISION,
    "captured_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StationPosition_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Station_active_kind_idx" ON "Station"("active", "kind");

-- CreateIndex
CREATE INDEX "StationPosition_station_id_captured_at_idx" ON "StationPosition"("station_id", "captured_at");

-- AddForeignKey
ALTER TABLE "Station" ADD CONSTRAINT "Station_tracker_user_id_fkey" FOREIGN KEY ("tracker_user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StationPosition" ADD CONSTRAINT "StationPosition_station_id_fkey" FOREIGN KEY ("station_id") REFERENCES "Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;
