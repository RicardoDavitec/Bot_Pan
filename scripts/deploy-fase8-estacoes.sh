#!/usr/bin/env bash
# Deploy Fase 8.1 (estacoes) — executar NO SERVIDOR em ~/Bot_Pan ou ~/deploys/Bot_Pan
set -euo pipefail

# cd "${1:-$HOME/Bot_Pan}"

echo "==> git pull"
git pull origin main

echo "==> build backend + frontend (use --network=host se ECONNRESET)"
if ! docker compose build backend frontend; then
  echo "Retry com network=host..."
  docker compose build --network=host backend frontend
fi

echo "==> up backend (recarrega .env)"
docker compose up -d backend

echo "==> migrate deploy (Station + StationPosition)"
docker compose run --rm backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma

echo "==> up frontend"
docker compose up -d frontend

echo "==> health check"
curl -fsS http://localhost:3690/health | head -c 500
echo ""

echo "Deploy 8.1+8.2.b concluido. Verifique /admin/config (Rastreio GPS) e GOOGLE_MAPS_API_KEY no backend (Roads API)."
