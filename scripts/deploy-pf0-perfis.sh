#!/usr/bin/env bash
# Deploy PF0 (perfis opcao B) — executar NO SERVIDOR no clone do Bot_Pan.
# Requer no .env: SEED_DEFAULT_PASSWORD (senha dos perfis @bot-pan.teste).
# Migration, seed e testes rodam no estagio builder (tem prisma CLI, ts-node e jest).
set -euo pipefail

set -a
# shellcheck disable=SC1091
[ -f .env ] && . ./.env
set +a
: "${SEED_DEFAULT_PASSWORD:?defina SEED_DEFAULT_PASSWORD no .env}"

DB_URL="postgresql://${POSTGRES_USER:-botpan}:${POSTGRES_PASSWORD:-botpan}@db:5432/${POSTGRES_DB:-botpan}"
NET="$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' bot_pan_postgres | awk '{print $1}')"

echo "==> git pull"
git pull origin main

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:pf0 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" \
    -e DATABASE_URL="$DB_URL" \
    -e SEED_TEST_PROFILES=true \
    -e SEED_DEFAULT_PASSWORD="$SEED_DEFAULT_PASSWORD" \
    -w /app/apps/backend bot_pan-backend-builder:pf0 sh -c "$1"
}

echo "==> migrate status (aborta se a init aparecer pendente: base sem baseline)"
STATUS="$(run_builder "npx prisma migrate status" 2>&1 || true)"
echo "$STATUS" | tail -8
if echo "$STATUS" | grep -q "00000000000000_init"; then
  echo "ERRO: init pendente — base nao baselined. Nao prosseguir; ver anexo PF0." >&2
  exit 1
fi

if echo "$STATUS" | grep -q "have failed"; then
  echo "==> migration falhou antes: marcar como revertida para reaplicar"
  run_builder "npx prisma migrate resolve --rolled-back 20260930090000_pf0_perfis_opcao_b"
fi

echo "==> migrate deploy (PF0)"
run_builder "npx prisma migrate deploy"

echo "==> seed (master + perfis de teste)"
run_builder "npx ts-node prisma/seed.ts"

echo "==> testes unitarios"
run_builder "npx jest"

echo "==> up backend + frontend (painel exige role OPERADOR/ADMIN_MASTER)"
docker compose up -d backend frontend
sleep 15
curl -fsS http://localhost:3690/health | head -c 500
echo ""
echo "PF0 ok. UAT: login com cada perfil @bot-pan.teste (anexo PF0 § Seed)."
