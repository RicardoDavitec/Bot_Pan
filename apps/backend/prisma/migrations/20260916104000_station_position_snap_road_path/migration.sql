-- Snap OSRM: origem do ponto + geometria de rua na gravacao (RN-SNAP-01).
ALTER TABLE "StationPosition" ADD COLUMN IF NOT EXISTS "snap_source" TEXT NOT NULL DEFAULT 'raw_gps';
ALTER TABLE "StationPosition" ADD COLUMN IF NOT EXISTS "road_path" JSONB;
