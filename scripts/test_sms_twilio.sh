#!/usr/bin/env bash
set -euo pipefail

# Testa configuracao Twilio usada pelo backend.
# Modo padrao: valida credenciais sem enviar SMS.
# Modo envio: usa --send --to +55DDDNUMERO para disparar um SMS real.

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
DEFAULT_ENV_FILE="$ROOT_DIR/apps/backend/.env"

ENV_FILE="${SMS_ENV_FILE:-$DEFAULT_ENV_FILE}"
SEND_MODE=false
TO_NUMBER=""
SMS_BODY="Teste Twilio Bot_Pan - $(date '+%Y-%m-%d %H:%M:%S')"
TIMEOUT_SECONDS="15"

read_env_value() {
  local key="$1"
  local file="$2"
  local line
  local value

  line="$(grep -E "^[[:space:]]*(export[[:space:]]+)?${key}[[:space:]]*=" "$file" | tail -n1 || true)"
  if [[ -z "$line" ]]; then
    return 0
  fi

  value="${line#*=}"
  value="$(echo "$value" | sed -E 's/^[[:space:]]+//; s/[[:space:]]+$//')"

  if [[ "$value" == \"*\" && "$value" == *\" ]]; then
    value="${value:1:${#value}-2}"
  elif [[ "$value" == \'*\' && "$value" == *\' ]]; then
    value="${value:1:${#value}-2}"
  fi

  echo "$value"
}

print_usage() {
  cat <<'USAGE'
Uso:
  scripts/test_sms_twilio.sh [opcoes]

Opcoes:
  --env-file <arquivo>   Arquivo .env para carregar variaveis (padrao: apps/backend/.env)
  --send                 Envia SMS real (sem isso, so valida credenciais)
  --to <numero>          Numero destino (ex: +5516999999999). Obrigatorio com --send
  --message <texto>      Mensagem customizada para envio real
  --timeout <segundos>   Timeout do curl (padrao: 15)
  -h, --help             Mostra esta ajuda

Variaveis esperadas:
  SMS_ENABLED=true
  SMS_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
  SMS_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
  SMS_MESSAGING_SERVICE_SID=MGxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

Exemplos:
  scripts/test_sms_twilio.sh
  scripts/test_sms_twilio.sh --env-file /opt/bot_pan/.env
  scripts/test_sms_twilio.sh --send --to +5516991738657
  scripts/test_sms_twilio.sh --send --to +5516991738657 --message "Teste SMS Bot_Pan"
USAGE
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --env-file)
      ENV_FILE="${2:-}"
      shift 2
      ;;
    --send)
      SEND_MODE=true
      shift
      ;;
    --to)
      TO_NUMBER="${2:-}"
      shift 2
      ;;
    --message)
      SMS_BODY="${2:-}"
      shift 2
      ;;
    --timeout)
      TIMEOUT_SECONDS="${2:-}"
      shift 2
      ;;
    -h|--help)
      print_usage
      exit 0
      ;;
    *)
      echo "[ERRO] Opcao invalida: $1"
      print_usage
      exit 1
      ;;
  esac
done

if ! command -v curl >/dev/null 2>&1; then
  echo "[ERRO] curl nao encontrado no PATH."
  exit 1
fi

if [[ -f "$ENV_FILE" ]]; then
  echo "[INFO] Carregando variaveis de: $ENV_FILE"
  SMS_ENABLED_FROM_FILE="$(read_env_value "SMS_ENABLED" "$ENV_FILE")"
  SMS_ACCOUNT_SID_FROM_FILE="$(read_env_value "SMS_ACCOUNT_SID" "$ENV_FILE")"
  SMS_AUTH_TOKEN_FROM_FILE="$(read_env_value "SMS_AUTH_TOKEN" "$ENV_FILE")"
  SMS_MESSAGING_SERVICE_SID_FROM_FILE="$(read_env_value "SMS_MESSAGING_SERVICE_SID" "$ENV_FILE")"
else
  echo "[INFO] Arquivo env nao encontrado ($ENV_FILE). Usando variaveis do ambiente atual."
fi

SMS_ENABLED_RAW="${SMS_ENABLED_FROM_FILE:-${SMS_ENABLED:-false}}"
SMS_ENABLED_NORMALIZED="$(echo "$SMS_ENABLED_RAW" | tr '[:upper:]' '[:lower:]')"
SMS_ACCOUNT_SID="${SMS_ACCOUNT_SID_FROM_FILE:-${SMS_ACCOUNT_SID:-}}"
SMS_AUTH_TOKEN="${SMS_AUTH_TOKEN_FROM_FILE:-${SMS_AUTH_TOKEN:-}}"
SMS_MESSAGING_SERVICE_SID="${SMS_MESSAGING_SERVICE_SID_FROM_FILE:-${SMS_MESSAGING_SERVICE_SID:-}}"

if [[ "$SMS_ENABLED_NORMALIZED" != "true" ]]; then
  echo "[ERRO] SMS_ENABLED=$SMS_ENABLED_NORMALIZED. Defina SMS_ENABLED=true para validar envio Twilio."
  exit 1
fi

if [[ -z "$SMS_ACCOUNT_SID" || -z "$SMS_AUTH_TOKEN" || -z "$SMS_MESSAGING_SERVICE_SID" ]]; then
  echo "[ERRO] Variaveis Twilio ausentes. Necessario definir:"
  echo "       SMS_ACCOUNT_SID, SMS_AUTH_TOKEN, SMS_MESSAGING_SERVICE_SID"
  exit 1
fi

if [[ "$SEND_MODE" == "true" && -z "$TO_NUMBER" ]]; then
  echo "[ERRO] --to e obrigatorio quando --send for usado."
  exit 1
fi

TWILIO_ACCOUNT_URL="https://api.twilio.com/2010-04-01/Accounts/${SMS_ACCOUNT_SID}.json"
TWILIO_MESSAGE_URL="https://api.twilio.com/2010-04-01/Accounts/${SMS_ACCOUNT_SID}/Messages.json"

echo "[INFO] Validando credenciais Twilio em: $TWILIO_ACCOUNT_URL"
ACCOUNT_RESPONSE_FILE="$(mktemp)"
ACCOUNT_STATUS="$(curl -sS -u "${SMS_ACCOUNT_SID}:${SMS_AUTH_TOKEN}" -o "$ACCOUNT_RESPONSE_FILE" -w "%{http_code}" --max-time "$TIMEOUT_SECONDS" "$TWILIO_ACCOUNT_URL" || true)"

if [[ "$ACCOUNT_STATUS" != "200" ]]; then
  echo "[ERRO] Falha na autenticacao Twilio (HTTP $ACCOUNT_STATUS)."
  echo "[INFO] Resposta:"
  cat "$ACCOUNT_RESPONSE_FILE"
  rm -f "$ACCOUNT_RESPONSE_FILE"
  exit 1
fi

ACCOUNT_FRIENDLY_NAME="$(grep -o '"friendly_name"[[:space:]]*:[[:space:]]*"[^"]*"' "$ACCOUNT_RESPONSE_FILE" | head -n1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')"
ACCOUNT_STATUS_TEXT="$(grep -o '"status"[[:space:]]*:[[:space:]]*"[^"]*"' "$ACCOUNT_RESPONSE_FILE" | head -n1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')"
rm -f "$ACCOUNT_RESPONSE_FILE"

echo "[OK] Credenciais validas. Conta: ${ACCOUNT_FRIENDLY_NAME:-n/a} | Status: ${ACCOUNT_STATUS_TEXT:-n/a}"
echo "[OK] Messaging Service SID configurado: $SMS_MESSAGING_SERVICE_SID"

if [[ "$SEND_MODE" != "true" ]]; then
  echo "[INFO] Dry-run concluido. Nenhum SMS foi enviado."
  echo "[INFO] Para enviar SMS real:"
  echo "       scripts/test_sms_twilio.sh --send --to +5516999999999"
  exit 0
fi

echo "[INFO] Enviando SMS de teste para: $TO_NUMBER"
MESSAGE_RESPONSE_FILE="$(mktemp)"
MESSAGE_STATUS="$(curl -sS -u "${SMS_ACCOUNT_SID}:${SMS_AUTH_TOKEN}" \
  -X POST "$TWILIO_MESSAGE_URL" \
  --max-time "$TIMEOUT_SECONDS" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  --data-urlencode "To=$TO_NUMBER" \
  --data-urlencode "MessagingServiceSid=$SMS_MESSAGING_SERVICE_SID" \
  --data-urlencode "Body=$SMS_BODY" \
  -o "$MESSAGE_RESPONSE_FILE" \
  -w "%{http_code}" || true)"

if [[ "$MESSAGE_STATUS" != "201" && "$MESSAGE_STATUS" != "200" ]]; then
  echo "[ERRO] Falha ao enviar SMS (HTTP $MESSAGE_STATUS)."
  echo "[INFO] Resposta Twilio:"
  cat "$MESSAGE_RESPONSE_FILE"
  rm -f "$MESSAGE_RESPONSE_FILE"
  exit 1
fi

MESSAGE_SID="$(grep -o '"sid"[[:space:]]*:[[:space:]]*"SM[^"]*"' "$MESSAGE_RESPONSE_FILE" | head -n1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')"
MESSAGE_STATUS_TEXT="$(grep -o '"status"[[:space:]]*:[[:space:]]*"[^"]*"' "$MESSAGE_RESPONSE_FILE" | head -n1 | sed -E 's/.*:[[:space:]]*"([^"]*)"/\1/')"
rm -f "$MESSAGE_RESPONSE_FILE"

echo "[OK] SMS enviado com sucesso."
echo "[OK] Twilio SID: ${MESSAGE_SID:-n/a}"
echo "[OK] Status inicial: ${MESSAGE_STATUS_TEXT:-n/a}"
