#!/usr/bin/env bash
# Deploy Fase 8.1 (estacoes) — executar NO SERVIDOR em ~/Bot_Pan ou ~/deploys/Bot_Pan
set -euo pipefail

# cd "${1:-$HOME/Bot_Pan}"

echo "==> git pull"
git pull origin main

echo "==> build backend + frontend (use --network=host se ECONNRESET)"
if ! docker compose build backend frontend; then
  echo "Retry com network=host usando docker build direto..."
  # docker compose build does not accept --network; fallback to docker build per service
  docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
  docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .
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

echo "Deploy 8.2 concluido. Verifique migrate, /admin/config, SSE estacoes e GOOGLE_MAPS_API_KEY."
echo ""
echo "=== Deploy P9 (filtros mapa Eventos ao Vivo) ==="
echo "No servidor, apos git pull:"
echo "  docker compose build --no-cache frontend"
echo "  docker compose up -d frontend"
echo "  curl -fsS http://localhost:3690/health"
echo "QA: /admin/eventos — filtros Panico/Saude, trilhas e base/garagem"
