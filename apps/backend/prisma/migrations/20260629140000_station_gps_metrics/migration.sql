-- Fase 8.2.e/g/h — bases, geofence, trips e paradas de atendimento

CREATE TYPE "StationMobilityState" AS ENUM (
  'IN_GARAGE',
  'OUTBOUND',
  'AT_OPERATIONAL_BASE',
  'ON_MISSION',
  'RETURNING'
);

CREATE TYPE "StationGeofenceKind" AS ENUM (
  'EXIT_GARAGE',
  'ENTER_GARAGE',
  'EXIT_OPERATIONAL',
  'ENTER_OPERATIONAL'
);

ALTER TABLE "Station"
  ADD COLUMN "garage_latitude" DOUBLE PRECISION,
  ADD COLUMN "garage_longitude" DOUBLE PRECISION,
  ADD COLUMN "operational_latitude" DOUBLE PRECISION,
  ADD COLUMN "operational_longitude" DOUBLE PRECISION,
  ADD COLUMN "mobility_state" "StationMobilityState";

CREATE TABLE "StationGeofenceEvent" (
  "id" TEXT NOT NULL,
  "station_id" TEXT NOT NULL,
  "kind" "StationGeofenceKind" NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "occurred_at" TIMESTAMP(3) NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StationGeofenceEvent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StationTrip" (
  "id" TEXT NOT NULL,
  "station_id" TEXT NOT NULL,
  "started_at" TIMESTAMP(3) NOT NULL,
  "ended_at" TIMESTAMP(3),
  "distance_meters" DOUBLE PRECISION,
  "duration_seconds" INTEGER,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "StationTrip_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "StationServiceStop" (
  "id" TEXT NOT NULL,
  "station_id" TEXT NOT NULL,
  "trip_id" TEXT,
  "started_at" TIMESTAMP(3) NOT NULL,
  "ended_at" TIMESTAMP(3) NOT NULL,
  "latitude" DOUBLE PRECISION NOT NULL,
  "longitude" DOUBLE PRECISION NOT NULL,
  "duration_seconds" INTEGER NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "StationServiceStop_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "StationGeofenceEvent_station_id_occurred_at_idx"
  ON "StationGeofenceEvent"("station_id", "occurred_at");

CREATE INDEX "StationTrip_station_id_started_at_idx"
  ON "StationTrip"("station_id", "started_at");

CREATE INDEX "StationServiceStop_station_id_started_at_idx"
  ON "StationServiceStop"("station_id", "started_at");

ALTER TABLE "StationGeofenceEvent"
  ADD CONSTRAINT "StationGeofenceEvent_station_id_fkey"
  FOREIGN KEY ("station_id") REFERENCES "Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StationTrip"
  ADD CONSTRAINT "StationTrip_station_id_fkey"
  FOREIGN KEY ("station_id") REFERENCES "Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StationServiceStop"
  ADD CONSTRAINT "StationServiceStop_station_id_fkey"
  FOREIGN KEY ("station_id") REFERENCES "Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "StationServiceStop"
  ADD CONSTRAINT "StationServiceStop_trip_id_fkey"
  FOREIGN KEY ("trip_id") REFERENCES "StationTrip"("id") ON DELETE SET NULL ON UPDATE CASCADE;
