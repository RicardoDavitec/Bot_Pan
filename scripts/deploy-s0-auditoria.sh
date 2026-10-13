#!/usr/bin/env bash
# Deploy S0 (Auditoria Corretiva — destravamento) — executar NO SERVIDOR no clone do Bot_Pan.
# Aplica as migrations S0.P3 (unaccent) e S0.P5 (flag SIGS + source no log), roda seed e testes
# no estagio builder, sobe backend+frontend e executa o aceite SQL da busca por similaridade.
# Requer no .env: SEED_DEFAULT_PASSWORD (senha dos perfis @bot-pan.teste).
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
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:s0 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" \
    -e DATABASE_URL="$DB_URL" \
    -e SEED_TEST_PROFILES=true \
    -e SEED_DEFAULT_PASSWORD="$SEED_DEFAULT_PASSWORD" \
    -w /app/apps/backend bot_pan-backend-builder:s0 sh -c "$1"
}

echo "==> migrate status (aborta se a init aparecer pendente: base sem baseline)"
STATUS="$(run_builder "npx prisma migrate status" 2>&1 || true)"
echo "$STATUS" | tail -8
if echo "$STATUS" | grep -q "00000000000000_init"; then
  echo "ERRO: init pendente — base nao baselined. Nao prosseguir; ver anexo PF0." >&2
  exit 1
fi

echo "==> migrate deploy (S0.P3 unaccent + S0.P5 flag SIGS)"
run_builder "npx prisma migrate deploy"

echo "==> seed (inclui Jose da Silva / Jose Silva Neto do aceite S0.P3)"
run_builder "npx ts-node prisma/seed.ts"

echo "==> testes unitarios (inclui S0.P4 quota e S0.P5 SIGS)"
run_builder "npx jest"

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS http://localhost:3690/health | head -c 500
echo ""

echo "==> aceite SQL S0.P3 (busca por similaridade)"
docker exec -i bot_pan_postgres psql -U "${POSTGRES_USER:-botpan}" -d "${POSTGRES_DB:-botpan}" \
  < scripts/s0p3-aceite-busca-similaridade.sql

echo ""
echo "S0 backend ok. Falta o aceite manual no APK (build novo): busca 'jose silva' acha Jose da Silva;"
echo "3 contatos inseriveis apos 2 buscas (429 so na busca); checkbox SIGS persiste e, sem resultado"
echo "local, busca no cadastro da saude (M2M SAMU na VM067)."
