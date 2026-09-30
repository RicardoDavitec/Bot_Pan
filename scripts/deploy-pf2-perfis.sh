#!/usr/bin/env bash
# Deploy PF2 (cadastro por perfil, chave contato, senha temporaria) — executar NO SERVIDOR no clone do Bot_Pan.
# Sem migration nova. Testes rodam no estagio builder (tem jest).
set -euo pipefail

set -a
# shellcheck disable=SC1091
[ -f .env ] && . ./.env
set +a

DB_URL="postgresql://${POSTGRES_USER:-botpan}:${POSTGRES_PASSWORD:-botpan}@db:5432/${POSTGRES_DB:-botpan}"
NET="$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' bot_pan_postgres | awk '{print $1}')"

echo "==> git pull"
git pull origin main

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:pf2 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" \
    -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:pf2 sh -c "$1"
}

echo "==> migrate status (esperado: nenhuma pendente)"
run_builder "npx prisma migrate status" 2>&1 | tail -5 || true

echo "==> testes unitarios"
run_builder "npx --no-install jest"

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS http://localhost:3690/health | head -c 500
echo ""
echo "PF2 ok. UAT: /signup com cada perfil e ?perfil=CONTATO&convite=TESTE1; painel: chave «Também é contato»; senha temporaria exige /trocar-senha."
