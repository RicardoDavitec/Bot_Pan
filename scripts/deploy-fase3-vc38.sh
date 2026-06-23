#!/usr/bin/env bash
# Deploy Fase 3 (backend + web + migration) — executar NO SERVIDOR em ~/Bot_Pan
# Commit: fase 3 alertas panic-saude e sair contato (vc38 mobile separado)
set -euo pipefail

cd ~/Bot_Pan

echo "==> git pull"
git pull origin main

echo "==> build backend + frontend"
docker compose build backend frontend

echo "==> up backend (recarrega .env — nao usar apenas restart)"
docker compose up -d backend

echo "==> migrate deploy"
docker compose run --rm backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma

echo "==> up frontend"
docker compose up -d frontend

echo "==> health check"
curl -fsS http://localhost:3690/health | head -c 500
echo ""

echo "Deploy concluido. Instale APK vc38 no aparelho para QA mobile (4.1 + 3.1)."
