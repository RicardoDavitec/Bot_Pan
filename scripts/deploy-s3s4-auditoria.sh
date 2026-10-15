#!/usr/bin/env bash
# Deploy S3+S4 (Auditoria Corretiva — Ondas 3 governanca/LGPD e 4 coerencia codigo x doc) — executar NO
# SERVIDOR no clone do Bot_Pan. Aplica as migrations S3.P2 (aprovacao), S3.P3 (email/cpf opcionais),
# S3.P4 (consentimento/retencao), S3.P5 (origem na auditoria), S4.P3 (acknowledged_at), S4.P4 (enum de
# servico da estacao), S4.P6 (quem acionou), S4.P8 (consentimento de audio), S4.P9 (encerramento pelo
# operador) e S4.P10 (configuracoes no banco), roda os testes no estagio builder, sobe backend+frontend
# e executa os aceites automatizaveis. Para antes de S5 (rebuild completo + testes manuais).
# S4.P10: antes de trocar o conteiner, copia o app-settings.json em uso para a tabela app_setting.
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

echo "==> pre-requisitos de dados (S3.P3: CHECK de titular com CPF e de email ou telefone)"
semcpf="$("${PSQL[@]}" -c "SELECT count(*) FROM \"User\" WHERE role = 'TITULAR' AND (cpf IS NULL OR cpf = '')")"
semcontato="$("${PSQL[@]}" -c "SELECT count(*) FROM \"User\" WHERE coalesce(email, '') = '' AND coalesce(phone, '') = ''")"
if [ "$semcpf" != "0" ] || [ "$semcontato" != "0" ]; then
  echo "ERRO: $semcpf titular(es) sem CPF e $semcontato usuario(s) sem email nem telefone; a migration S3.P3 falharia." >&2
  exit 1
fi
ok "titulares com CPF e usuarios com email ou telefone"

echo "==> S4.P10: copia das configuracoes do painel em uso (arquivo dentro do conteiner atual)"
SETTINGS_BACKUP="$(mktemp)"
if docker exec bot_pan_backend cat /app/apps/backend/dist/config/app-settings.json > "$SETTINGS_BACKUP" 2>/dev/null \
  && [ -s "$SETTINGS_BACKUP" ]; then
  echo "  $(grep -c ':' "$SETTINGS_BACKUP") chaves copiadas"
else
  echo "  sem arquivo no conteiner atual; o backend semeia com os padroes"
  : > "$SETTINGS_BACKUP"
fi

echo "==> build builder + backend + frontend"
docker build --network=host --target builder -f Dockerfile.backend -t bot_pan-backend-builder:s3s4 .
docker compose build backend || docker build --network=host -f Dockerfile.backend -t bot_pan-backend:latest .
docker compose build frontend || docker build --network=host -f Dockerfile.frontend -t bot_pan-frontend:latest .

run_builder() {
  docker run --rm --network "$NET" -e DATABASE_URL="$DB_URL" \
    -w /app/apps/backend bot_pan-backend-builder:s3s4 sh -c "$1"
}

echo "==> migrate status (aborta se a init aparecer pendente: base sem baseline)"
STATUS="$(run_builder "npx prisma migrate status" 2>&1 || true)"
echo "$STATUS" | tail -12
if echo "$STATUS" | grep -q "00000000000000_init"; then
  echo "ERRO: init pendente — base nao baselined. Nao prosseguir; ver anexo PF0." >&2
  exit 1
fi

echo "==> migrate deploy (S3.P2..P5, S4.P3, S4.P4, S4.P6, S4.P8, S4.P9, S4.P10)"
run_builder "npx prisma migrate deploy"

if [ -s "$SETTINGS_BACKUP" ]; then
  echo "==> S4.P10: grava as configuracoes copiadas em app_setting (nao sobrescreve chave ja gravada)"
  { printf 'INSERT INTO app_setting (key, value, updated_at) SELECT key, value, now() FROM jsonb_each($cfg$'
    cat "$SETTINGS_BACKUP"
    printf '$cfg$::jsonb) ON CONFLICT (key) DO NOTHING;\n'; } | "${PSQL[@]}"
fi
rm -f "$SETTINGS_BACKUP"

echo "==> testes unitarios + e2e (S3 + S4)"
run_builder "npx jest"

echo "==> up backend + frontend"
docker compose up -d backend frontend
sleep 15
curl -fsS "$API/health" | head -c 500
echo ""

echo "==> aceites automatizados"
col() { "${PSQL[@]}" -c "SELECT count(*) FROM information_schema.columns WHERE table_name='$1' AND column_name IN ($2)"; }

echo "-- S3.P2 conta nasce PENDING e guarda quem aprovou"
d="$("${PSQL[@]}" -c "SELECT column_default FROM information_schema.columns WHERE table_name='User' AND column_name='account_status'")"
echo "$d" | grep -q PENDING && ok "default account_status = PENDING" || ko "default account_status = $d"
[ "$(col User "'approved_by_id','approved_at','rejected_reason'")" = "3" ] && ok "colunas de aprovacao" || ko "colunas de aprovacao ausentes"
echo "  aprovacoes reconstituidas: $("${PSQL[@]}" -c "SELECT count(approved_at) || ' de ' || count(*) FROM \"User\" WHERE account_status = 'ACTIVE'")"

echo "-- S3.P3 email/cpf opcionais"
n="$("${PSQL[@]}" -c "SELECT count(*) FROM information_schema.columns WHERE table_name='User' AND column_name IN ('email','cpf') AND is_nullable='YES'")"
[ "$n" = "2" ] && ok "email e cpf aceitam nulo" || ko "email/cpf ainda NOT NULL ($n/2)"
c="$("${PSQL[@]}" -c "SELECT count(*) FROM pg_constraint WHERE conname IN ('user_titular_cpf_ck','user_email_or_phone_ck')")"
[ "$c" = "2" ] && ok "CHECKs titular com CPF e email ou telefone" || ko "CHECKs S3.P3 ausentes ($c/2)"

echo "-- S3.P4 consentimento e retencao"
[ "$(col User "'consent_version','consent_at','consent_ip'")" = "3" ] && ok "colunas de consentimento" || ko "colunas de consentimento ausentes"
if docker logs bot_pan_backend 2>&1 | grep -q "Retencao ContactSearchLog"; then
  ok "worker de retencao de buscas iniciado"
else
  ko "worker de retencao de buscas nao iniciou"
fi

echo "-- S3.P5 auditoria com origem"
[ "$(col AuditLog "'ip','user_agent','request_id'")" = "3" ] && ok "colunas de origem na auditoria" || ko "colunas de origem ausentes"

echo "-- S4.P3 acknowledgedAt"
[ "$(col PanicEvent "'acknowledged_at','acknowledged_by_id'")" = "2" ] && ok "colunas acknowledged_*" || ko "rename S4.P3 nao aplicado"
reg="$("${PSQL[@]}" -c "SELECT to_regclass('panic_event_recognized_compat') IS NOT NULL")"
[ "$reg" = "t" ] && ok "view de compatibilidade panic_event_recognized_compat" || ko "view de compatibilidade ausente"

echo "-- S4.P4 servico da estacao como enum"
t="$("${PSQL[@]}" -c "SELECT udt_name FROM information_schema.columns WHERE table_name='Station' AND column_name='service'")"
[ "$t" = "StationService" ] && ok "Station.service = StationService" || ko "Station.service tipo $t"

echo "-- S4.P5 upload de audio por POST"
code="$(curl -s -m 3 -o /dev/null -w '%{http_code}' -X POST "$API/panic-events/x/audio" || true)"
[ "$code" = "401" ] && ok "POST /panic-events/:id/audio existe (sem token -> 401)" || ko "POST audio respondeu $code (esperado 401)"

echo "-- S4.P6 quem acionou"
[ "$(col PanicEvent "'triggered_by_user_id','triggered_by_role'")" = "2" ] && ok "colunas triggered_by_*" || ko "colunas S4.P6 ausentes"
echo "  eventos com acionador registrado: $("${PSQL[@]}" -c "SELECT count(triggered_by_user_id) || ' de ' || count(*) FROM \"PanicEvent\"")"

# Senha propositalmente errada: valida resolucao do identificador (e-mail e CPF) e a auditoria de
# origem sem depender da senha real dos usuarios de teste.
echo "-- S3.P3/S3.P5 tentativa de login (senha errada) por e-mail e por CPF auditada com origem"
TEST_ID="$("${PSQL[@]}" -c "SELECT id FROM \"User\" WHERE email = 'titular.panico@bot-pan.teste'")"
TEST_CPF="$("${PSQL[@]}" -c "SELECT cpf FROM \"User\" WHERE email = 'titular.panico@bot-pan.teste'")"
echo "-- S4.P8 consentimento especifico de audio"
[ "$(col User "'audio_consent_version','audio_consent_at','audio_consent_ip','audio_consent_revoked_at'")" = "4" ] \
  && ok "colunas audio_consent_*" || ko "colunas de consentimento de audio ausentes"

echo "-- S4.P9 encerramento pelo operador"
reg="$("${PSQL[@]}" -c "SELECT to_regclass('panic_event_contact_attempt') IS NOT NULL")"
[ "$reg" = "t" ] && ok "tabela panic_event_contact_attempt" || ko "tabela panic_event_contact_attempt ausente"
[ "$(col PanicEvent "'closed_by_id','close_reason','close_note','close_notified_at'")" = "4" ] && ok "colunas close_*" || ko "colunas close_* ausentes"
code="$(curl -s -m 3 -o /dev/null -w '%{http_code}' "$API/panic-events/x/operator-close" || true)"
[ "$code" = "401" ] && ok "GET /panic-events/:id/operator-close existe (sem token -> 401)" || ko "operator-close respondeu $code (esperado 401)"

echo "-- S4.P10 configuracoes no banco"
n="$("${PSQL[@]}" -c "SELECT count(*) FROM app_setting")"
[ "$n" -ge 33 ] 2>/dev/null && ok "app_setting com $n chaves" || ko "app_setting com $n chaves (esperado >= 33)"
reg="$("${PSQL[@]}" -c "SELECT to_regclass('user_panel_preference') IS NOT NULL")"
[ "$reg" = "t" ] && ok "tabela user_panel_preference" || ko "tabela user_panel_preference ausente"

if [ -n "$TEST_ID" ]; then
  for ident in "titular.panico@bot-pan.teste" "$TEST_CPF"; do
    [ -n "$ident" ] || continue
    RID="deploy-s3s4-$(date +%s%N)"
    code="$(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' -H "x-request-id: $RID" \
      -d "{\"email\":\"$ident\",\"password\":\"senha-errada-de-teste\"}" "$API/auth/login" || true)"
    sleep 1
    a="$("${PSQL[@]}" -c "SELECT count(*) FROM \"AuditLog\" WHERE request_id = '$RID' AND action = 'LOGIN_FAILED' AND user_id = '$TEST_ID' AND ip IS NOT NULL")"
    label="$( [ "$ident" = "$TEST_CPF" ] && echo CPF || echo e-mail )"
    [ "$code" = "401" ] && [ "$a" = "1" ] && ok "login por $label resolve o usuario e audita LOGIN_FAILED com ip e request_id" \
      || ko "login por $label: http $code, auditoria $a (esperado 401 e 1)"
  done
else
  echo "  (titular.panico@bot-pan.teste ausente: validar login e auditoria manualmente)"
fi

echo ""
if [ "$FAIL" = "0" ]; then
  echo "S3+S4 backend ok. Falta o aceite manual com o APK novo (build no WSL) e o painel:"
else
  echo "S3+S4 com FALHAS acima. Corrigir antes do aceite manual:"
fi
echo "  S3.P1 contato recem-aceito NAO ve alertas anteriores ao aceite; historico pagina de 50 em 50;"
echo "  S3.P2 cadastro publico nasce PENDENTE; aprovar no painel grava quem aprovou; recusar pede motivo;"
echo "  S3.P3 login por CPF e por celular (unico); cadastro assistido sem e-mail funciona;"
echo "  S3.P4 login pelo APK novo grava consent_version=2026-10 no usuario;"
echo "  S3.P5 acoes no painel aparecem na auditoria com IP e request_id;"
echo "  S4.P3 painel mostra 'Reconhecido' com data/operador como antes;"
echo "  S4.P4 deslocar o aparelho offline e voltar: pontos chegam com source=OFFLINE_SYNC sem mover a posicao atual;"
echo "  S4.P5 alerta sem rede: audio entra na fila e sobe sozinho quando a rede volta;"
echo "  S4.P6 cuidador na aba SAMU aciona SAUDE/PANICO pelo titular; painel mostra 'Acionado por: cuidador';"
echo "  S4.P7 POST /panic-events com eventType=saude e healthRiskProfile=alto cria evento HEALTH/HIGH;"
echo "  S4.P8 APK novo pergunta o consentimento de audio; com 'Agora nao' o alerta sai sem gravar; Perfil liga/desliga;"
echo "  S4.P9 painel: 'Encerrar selecionado' -> registrar Atendeu/Nao atendeu -> encerrar; grupo recebe SMS e e-mail;"
echo "  S4.P10 mudar uma configuracao no painel, rodar o rebuild de novo e conferir que o valor permaneceu."
exit "$FAIL"
