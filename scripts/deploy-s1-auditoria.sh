#!/usr/bin/env bash
# Deploy S1 (Auditoria Corretiva — Onda 1 seguranca e vida) — executar NO SERVIDOR no clone do Bot_Pan.
# Aplica as migrations S1.P1 (clock skew), S1.P2 (audio_filename + backfill) e S1.P7 (panic_code_counter),
# roda os testes no estagio builder, sobe backend+frontend e executa os aceites automatizaveis.
# Opcional: S1_STRESS=1 dispara 50 acionamentos simultaneos com titular.panico@bot-pan.teste
# (cria 50 eventos reais e notifica os contatos desse perfil de teste; encerrar depois no painel).
set -euo pipefail

set -a
# shellcheck disable=SC1091
[ -f .env ] && . ./.env
set +a

API="http://localhost:3690"
PSQL=(docker exec -i bot_pan_postgres psql -U "${POSTGRES_USER:-botpan}" -d "${POSTGRES_DB:-botpan}" -At)
DB_URL="postgresql://${POSTGRES_USER:-botpan}:${POSTGRES_PASSWORD:-botpan}@db:5432/${POSTGRES_DB:-botpan}"
NET="$(docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}} {{end}}' bot_pan_postgres | awk '{print $1}')"
FAIL=0
ok() { echo "  OK   $*"; }
ko() { echo "  FALHA $*"; FAIL=1; }

echo "==> BASE_URL (S1.P3: unica fonte das URLs absolutas)"
case "${BASE_URL:-}" in
  "") echo "  .env sem BASE_URL: compose usa https://api-panico.franca.sp.gov.br" ;;
  *localhost*|*127.0.0.1*) echo "  AVISO: BASE_URL=${BASE_URL} (links externos apontarao para localhost; use o dominio publico)" ;;
  *) ok "BASE_URL=${BASE_URL}" ;;
esac

echo "==> git pull"
git pull origin main

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:s1 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:s1 sh -c "$1"
}

echo "==> migrate status (aborta se a init aparecer pendente: base sem baseline)"
STATUS="$(run_builder "npx prisma migrate status" 2>&1 || true)"
echo "$STATUS" | tail -8
if echo "$STATUS" | grep -q "00000000000000_init"; then
  echo "ERRO: init pendente — base nao baselined. Nao prosseguir; ver anexo PF0." >&2
  exit 1
fi

echo "==> migrate deploy (S1.P1 clock skew, S1.P2 audio_filename, S1.P7 panic_code_counter)"
run_builder "npx prisma migrate deploy"

echo "==> testes unitarios + e2e (S1.P1..P7)"
run_builder "npx jest"

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS "$API/health" | head -c 500
echo ""

echo "==> aceites automatizados"

echo "-- S1.P2 audio autenticado"
code="$(curl -s -o /dev/null -w '%{http_code}' "$API/uploads/panic-audio/qualquer.m4a")"
[ "$code" = "404" ] && ok "estatico /uploads removido (404)" || ko "/uploads respondeu $code (esperado 404)"
EV_AUDIO="$("${PSQL[@]}" -c "SELECT id FROM \"PanicEvent\" WHERE audio_filename IS NOT NULL ORDER BY created_at DESC LIMIT 1")"
if [ -n "$EV_AUDIO" ]; then
  code="$(curl -s -o /dev/null -w '%{http_code}' "$API/panic-events/$EV_AUDIO/audio")"
  [ "$code" = "401" ] && ok "audio sem token -> 401" || ko "audio sem token respondeu $code (esperado 401)"
  bad="$("${PSQL[@]}" -c "SELECT count(*) FROM \"PanicEvent\" WHERE audio_url LIKE '%/uploads/%'")"
  [ "$bad" = "0" ] && ok "nenhum audio_url legado /uploads" || ko "$bad audio_url ainda em /uploads"
else
  echo "  (sem evento com audio para testar o 401; validar no APK)"
fi

echo "-- S1.P5 audio no volume nomeado + restart preserva arquivo"
docker exec bot_pan_backend sh -c 'mkdir -p "$PANIC_AUDIO_DIR" && echo s1p5 > "$PANIC_AUDIO_DIR/.s1p5-sentinela"'
docker compose restart backend >/dev/null
sleep 10
if docker exec bot_pan_backend sh -c 'test -f "$PANIC_AUDIO_DIR/.s1p5-sentinela"'; then
  ok "arquivo sobreviveu ao restart ($(docker exec bot_pan_backend printenv PANIC_AUDIO_DIR))"
else
  ko "arquivo sumiu no restart"
fi
docker exec bot_pan_backend sh -c 'rm -f "$PANIC_AUDIO_DIR/.s1p5-sentinela"'
if docker logs bot_pan_backend 2>&1 | grep -q "Retencao de audio"; then
  ok "worker de retencao iniciado"
else
  ko "worker de retencao nao iniciou"
fi

echo "-- S1.P7 contador atomico do publicCode"
"${PSQL[@]}" -c "SELECT prefix, seq FROM panic_code_counter ORDER BY prefix DESC LIMIT 3" || ko "tabela panic_code_counter ausente"
dup="$("${PSQL[@]}" -c "SELECT count(*) FROM (SELECT public_code FROM \"PanicEvent\" WHERE public_code IS NOT NULL GROUP BY 1 HAVING count(*) > 1) d")"
[ "$dup" = "0" ] && ok "nenhum publicCode duplicado" || ko "$dup publicCode duplicados"

if [ "${S1_STRESS:-0}" = "1" ]; then
  : "${SEED_DEFAULT_PASSWORD:?defina SEED_DEFAULT_PASSWORD no .env para o teste de concorrencia}"
  echo "-- S1.P7 50 acionamentos simultaneos (titular.panico@bot-pan.teste)"
  TOKEN="$(curl -fsS -H 'Content-Type: application/json' \
    -d "{\"email\":\"titular.panico@bot-pan.teste\",\"password\":\"${SEED_DEFAULT_PASSWORD}\"}" \
    "$API/auth/login" | sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p')"
  [ -n "$TOKEN" ] || { ko "login do titular de teste falhou"; exit 1; }
  OUT="$(mktemp)"
  for _ in $(seq 1 50); do
    curl -s -o /dev/null -w '%{http_code}\n' -H "Authorization: Bearer $TOKEN" \
      -F latitude=-20.5386 -F longitude=-47.4009 -F accuracyM=10 "$API/panic-events" >> "$OUT" &
  done
  wait
  echo "  status: $(sort "$OUT" | uniq -c | tr '\n' ' ')"
  n201="$(grep -c '^201$' "$OUT" || true)"
  [ "$n201" = "50" ] && ok "50/50 criados, nenhum 500" || ko "$n201/50 criados"
  rm -f "$OUT"
fi

echo ""
if [ "$FAIL" = "0" ]; then
  echo "S1 backend ok. Falta o aceite manual com o APK novo (build no WSL):"
else
  echo "S1 com FALHAS acima. Corrigir antes do aceite manual:"
fi
echo "  S1.P1 aparelho com relogio +10 min aciona e o painel mostra 'Horario do aparelho desajustado';"
echo "  S1.P2 audio toca no APK (detalhe do evento recebido) e no painel web;"
echo "  S1.P4 envio de audio invalido no PATCH -> 415;"
echo "  S1.P6 titular PENDING ve 'ligue 190/192'; desativar conta derruba o JWT e o refresh;"
echo "  PEND-20261013-001 (S0.P5) busca no SIGS com checkbox marcado acha o cadastro da saude."
exit "$FAIL"
