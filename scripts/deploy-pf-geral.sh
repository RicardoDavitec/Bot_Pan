#!/usr/bin/env bash
# Deploy geral do plano PF (PF0-PF6) para o UAT integrado (PF7.P1)
# Executar NO SERVIDOR no clone do Bot_Pan. Sem migration nova (schema veio no PF0).
# Testes rodam no estagio builder (tem jest).
set -euo pipefail

set -a
# shellcheck disable=SC1091
[ -f .env ] && . ./.env
set +a

API="http://localhost:3690"
DB_URL="postgresql://${POSTGRES_USER:-botpan}:${POSTGRES_PASSWORD:-botpan}@db:5432/${POSTGRES_DB:-botpan}"
NET="$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' bot_pan_postgres | awk '{print $1}')"

echo "==> git pull"
git pull origin main

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:pf-geral .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" \
    -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:pf-geral sh -c "$1"
}

echo "==> migrate status (esperado: nenhuma pendente)"
run_builder "npx prisma migrate status" 2>&1 | tail -5 || true

echo "==> testes unitarios + e2e mockado"
run_builder "npx --no-install jest"

echo "==> env opcional"
for var in PUBLIC_WEB_ORIGIN SMTP_HOST PASSWORD_MAX_AGE_DAYS CONTACT_SEARCH_MIN_SIMILARITY APP_MIN_SUPPORTED_BUILD; do
  if grep -q "^${var}=" .env 2>/dev/null; then echo "  ${var} definido"; else echo "  ${var} ausente (usa padrao)"; fi
done

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS "$API/health" | head -c 500
echo ""

code() { curl -s -o /dev/null -w "%{http_code}" "$@"; }
check() {
  local label="$1" expected="$2" got="$3"
  if [ "$got" = "$expected" ]; then echo "  ok   $label -> $got"; else echo "  FALHA $label -> $got (esperado $expected)"; fi
}

echo "==> contrato sem legado (PF6)"
check "cadastro com supportOnly" 400 \
  "$(code -X POST -H 'Content-Type: application/json' -d '{"supportOnly":true}' "$API/auth/register")"
check "cadastro com contactCpfs" 400 \
  "$(code -X POST -H 'Content-Type: application/json' -d '{"contactCpfs":[]}' "$API/auth/register")"
check "rota my-support-links removida" 404 "$(code "$API/contacts/my-support-links")"
check "rota leave-as-contact removida" 404 "$(code -X POST "$API/contacts/leave-as-contact/x")"
check "forgot-password removido" 404 \
  "$(code -X POST -H 'Content-Type: application/json' -d '{}' "$API/auth/forgot-password")"
check "password/start sem corpo" 400 \
  "$(code -X POST -H 'Content-Type: application/json' -d '{}' "$API/auth/password/start")"

echo "==> build minimo do APK"
LATEST="$(curl -s "$API/app-releases/latest?platform=ANDROID&variant=vitaguard" || true)"
echo "  $LATEST" | head -c 400
echo ""
if echo "$LATEST" | grep -q '"minSupportedBuild"'; then
  echo "  ok   minSupportedBuild publicado"
else
  echo "  aviso: sem release APK publicada; suba o APK 2.24 (build 65) no Centro de Distribuicao"
fi

echo ""
echo "PF0-PF6 no ar. UAT (PF7.P1): anexo PF0 § Roteiro de UAT, com APK 2.24 (vc65) em todos os aparelhos."
