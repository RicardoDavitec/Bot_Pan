#!/usr/bin/env bash
# Deploy PF3 + PF4 (vinculo de contato por busca/convite; senha por codigo SMS e troca por politica)
# Executar NO SERVIDOR no clone do Bot_Pan. Sem migration nova (schema veio no PF0).
# Testes rodam no estagio builder (tem jest).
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
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:pf34 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" \
    -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:pf34 sh -c "$1"
}

echo "==> migrate status (esperado: nenhuma pendente)"
run_builder "npx prisma migrate status" 2>&1 | tail -5 || true

echo "==> pg_trgm + f_unaccent_lower (busca por nome; falha aqui = migration PF0 ausente)"
docker exec bot_pan_postgres psql -U "${POSTGRES_USER:-botpan}" -d "${POSTGRES_DB:-botpan}" -tAc \
  "SELECT string_agg(extname, ',') FROM pg_extension WHERE extname IN ('pg_trgm','unaccent'); SELECT f_unaccent_lower('João');"

echo "==> testes unitarios + e2e mockado"
run_builder "npx --no-install jest"

echo "==> env opcional (SMS/e-mail dos convites e do codigo de senha)"
for var in PUBLIC_WEB_ORIGIN SMTP_HOST PASSWORD_MAX_AGE_DAYS CONTACT_SEARCH_MIN_SIMILARITY; do
  if grep -q "^${var}=" .env 2>/dev/null; then echo "  ${var} definido"; else echo "  ${var} ausente (usa padrao)"; fi
done

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS http://localhost:3690/health | head -c 500
echo ""
curl -s -o /dev/null -w "password/start sem corpo -> HTTP %{http_code} (esperado 400)\n" \
  -X POST -H 'Content-Type: application/json' -d '{}' http://localhost:3690/auth/password/start
curl -s -o /dev/null -w "forgot-password removido -> HTTP %{http_code} (esperado 404)\n" \
  -X POST -H 'Content-Type: application/json' -d '{}' http://localhost:3690/auth/forgot-password
echo "PF3+PF4 ok. UAT no APK 2.23: busca por nome (2 tentativas), entrada manual/convite, aceitar/recusar/deixar na aba Apoio,"
echo "Perfil > Deixar de ser contato; Esqueci minha senha com codigo SMS; painel Usuarios > Forcar troca de senha."
