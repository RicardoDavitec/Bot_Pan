#!/usr/bin/env bash
# Deploy S2 (Auditoria Corretiva — Onda 2 integridade do alerta) — executar NO SERVIDOR no clone do Bot_Pan.
# Aplica as migrations S2.P1 (first_viewed), S2.P3 (samu_status), S2.P4 (trigger_* + reparo do rastro)
# e S2.P7 (live_event_outbox), roda os testes no estagio builder, sobe backend+frontend e executa os
# aceites automatizaveis.
# Opcional: S1_STRESS_CLEANUP=1 encerra os eventos OPEN de titular.panico@bot-pan.teste (teste de
# concorrencia da S1) para nao poluir o painel. So toca eventos desse usuario de teste.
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

echo "==> git pull"
git pull origin main

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:s2 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:s2 sh -c "$1"
}

echo "==> rastros corrompidos antes do reparo (S2.P4)"
"${PSQL[@]}" -c "SELECT count(*) FROM \"PanicEvent\" WHERE jsonb_typeof(location_trail) = 'object'"

echo "==> migrate status (aborta se a init aparecer pendente: base sem baseline)"
STATUS="$(run_builder "npx prisma migrate status" 2>&1 || true)"
echo "$STATUS" | tail -8
if echo "$STATUS" | grep -q "00000000000000_init"; then
  echo "ERRO: init pendente — base nao baselined. Nao prosseguir; ver anexo PF0." >&2
  exit 1
fi

echo "==> migrate deploy (S2.P1 first_viewed, S2.P3 samu_status, S2.P4 trigger_*, S2.P7 outbox)"
run_builder "npx prisma migrate deploy"

echo "==> testes unitarios + e2e (S2.P1..P7)"
run_builder "npx jest"

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS "$API/health" | head -c 500
echo ""

echo "==> aceites automatizados"

echo "-- S2.P1 visualizar != reconhecer"
col="$("${PSQL[@]}" -c "SELECT count(*) FROM information_schema.columns WHERE table_name='PanicEvent' AND column_name IN ('first_viewed_at','recognized_by_id')")"
[ "$col" = "2" ] && ok "colunas first_viewed_at e recognized_by_id" || ko "colunas S2.P1 ausentes ($col/2)"

echo "-- S2.P3 IMPORTADO nao e mais status"
imp="$("${PSQL[@]}" -c "SELECT count(*) FROM \"PanicEvent\" WHERE status = 'IMPORTADO'")"
[ "$imp" = "0" ] && ok "nenhum evento com status IMPORTADO" || ko "$imp eventos ainda IMPORTADO"

echo "-- S2.P4 origem imutavel e rastro reparado"
bad="$("${PSQL[@]}" -c "SELECT count(*) FROM \"PanicEvent\" WHERE jsonb_typeof(location_trail) = 'object'")"
[ "$bad" = "0" ] && ok "nenhum rastro gravado como objeto {push}" || ko "$bad rastros ainda corrompidos"
echo "  origem conhecida: $("${PSQL[@]}" -c "SELECT count(trigger_latitude) || ' de ' || count(*) FROM \"PanicEvent\"")"

echo "-- S2.P6 worker de escalonamento a cada 15 s"
if docker logs bot_pan_backend 2>&1 | grep -q "Worker de escalonamento iniciado (intervalo=15000ms)"; then
  ok "worker de escalonamento com intervalo 15 s"
else
  ko "worker de escalonamento nao iniciou com 15 s (ver PANIC_ESCALATION_POLL_MS)"
fi

echo "-- S2.P7 barramento SSE e stream restrito"
reg="$("${PSQL[@]}" -c "SELECT to_regclass('live_event_outbox') IS NOT NULL")"
[ "$reg" = "t" ] && ok "tabela live_event_outbox" || ko "tabela live_event_outbox ausente"
code="$(curl -s -m 3 -o /dev/null -w '%{http_code}' "$API/panic-events/stream" || true)"
[ "$code" = "401" ] && ok "stream sem token -> 401" || ko "stream sem token respondeu $code (esperado 401)"
if [ -n "${SEED_DEFAULT_PASSWORD:-}" ]; then
  TOKEN="$(curl -fsS -H 'Content-Type: application/json' \
    -d "{\"email\":\"titular.panico@bot-pan.teste\",\"password\":\"${SEED_DEFAULT_PASSWORD}\"}" \
    "$API/auth/login" | sed -n 's/.*"accessToken":"\([^"]*\)".*/\1/p' || true)"
  if [ -n "$TOKEN" ]; then
    code="$(curl -s -m 3 -o /dev/null -w '%{http_code}' "$API/panic-events/stream?token=$TOKEN" || true)"
    [ "$code" = "403" ] && ok "stream com token de TITULAR -> 403" || ko "stream de TITULAR respondeu $code (esperado 403)"
  else
    echo "  (login do titular de teste falhou; validar 403 manualmente)"
  fi
else
  echo "  (sem SEED_DEFAULT_PASSWORD: validar 403 do titular manualmente)"
fi

if [ "${S1_STRESS_CLEANUP:-0}" = "1" ]; then
  echo "-- limpeza: eventos OPEN do teste de concorrencia (titular.panico@bot-pan.teste)"
  "${PSQL[@]}" -c "UPDATE \"PanicEvent\" e SET status = 'CLOSED', closed_at = now()
    FROM \"User\" u WHERE u.id = e.user_id AND u.email = 'titular.panico@bot-pan.teste' AND e.status = 'OPEN'
    RETURNING e.id" | wc -l | xargs -I{} echo "  {} evento(s) de teste encerrado(s)"
fi

echo ""
if [ "$FAIL" = "0" ]; then
  echo "S2 backend ok. Falta o aceite manual com o APK novo (build no WSL) e o painel:"
else
  echo "S2 com FALHAS acima. Corrigir antes do aceite manual:"
fi
echo "  S2.P1 abrir o alerta no APK do contato NAO reconhece; 'Estou indo ajudar' reconhece; painel mostra 'Visualizado ... NAO RECONHECIDO';"
echo "  S2.P2 titular ve 'Avisado por app e SMS' / 'Nao conseguimos avisar' e o botao LIGAR 190/192;"
echo "  S2.P3 importar no SAMU e a sala continua aberta para mensagens;"
echo "  S2.P4/P5 deslocar o aparelho: painel mostra 'Origem' e o rastro cresce ponto a ponto;"
echo "  S2.P6 alerta sem 'Estou indo' por 90 s: OPERATOR_ALARM; por 180 s: push 'ligue 190' aos contatos;"
echo "  S2.P7 derrubar a rede do painel por 20 s: ao voltar, os eventos do intervalo aparecem;"
echo "  S2.P8 Poco F5: 'Protecao do aparelho' + 'Testar protecao' com o app fechado (baseline no anexo OEM)."
exit "$FAIL"
