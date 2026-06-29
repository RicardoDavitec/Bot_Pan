#!/usr/bin/env bash
# Simula estacao movel se movendo no mapa ao vivo (POST /stations/:id/position).
# Uso:
#   export BOT_PAN_API="https://api-panico.franca.sp.gov.br"
#   export BOT_PAN_ADMIN_EMAIL="admin@exemplo.com"
#   export BOT_PAN_ADMIN_PASSWORD="sua-senha"
#   bash scripts/simulate-station-movement.sh <STATION_UUID>
#
# Listar estacoes moveis:
#   bash scripts/simulate-station-movement.sh --list
set -euo pipefail

API="${BOT_PAN_API:-https://api-panico.franca.sp.gov.br}"
EMAIL="${BOT_PAN_ADMIN_EMAIL:-}"
PASSWORD="${BOT_PAN_ADMIN_PASSWORD:-}"
POINTS="${BOT_PAN_SIM_POINTS:-15}"
INTERVAL="${BOT_PAN_SIM_INTERVAL_SEC:-6}"

if [[ "${1:-}" == "--list" || "${1:-}" == "-l" ]]; then
  if [[ -z "$EMAIL" || -z "$PASSWORD" ]]; then
    echo "Defina BOT_PAN_ADMIN_EMAIL e BOT_PAN_ADMIN_PASSWORD" >&2
    exit 1
  fi
  LOGIN_JSON=$(curl -sS -X POST "$API/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")
  TOKEN=$(echo "$LOGIN_JSON" | jq -r '.accessToken // .access_token // empty')
  if [[ -z "$TOKEN" || "$TOKEN" == "null" ]]; then
    echo "Login falhou:" >&2
    echo "$LOGIN_JSON" | jq . >&2
    exit 1
  fi
  echo "Estacoes cadastradas (MOBILE em destaque):"
  curl -sS "$API/stations" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Accept: application/json" | jq -r '
      .[] | select(.kind == "MOBILE") |
      "[\(.id)] \(.name) — \(.service) — lat=\(.latitude // "sem") lng=\(.longitude // "sem")"
    '
  exit 0
fi

STATION_ID="${1:-}"
if [[ -z "$STATION_ID" ]]; then
  echo "Uso: $0 <STATION_UUID>" >&2
  echo "     $0 --list   # listar estacoes moveis" >&2
  exit 1
fi

if [[ -z "$EMAIL" || -z "$PASSWORD" ]]; then
  echo "Defina BOT_PAN_ADMIN_EMAIL e BOT_PAN_ADMIN_PASSWORD" >&2
  exit 1
fi

echo "==> Login em $API"
LOGIN_JSON=$(curl -sS -X POST "$API/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")

TOKEN=$(echo "$LOGIN_JSON" | jq -r '.accessToken // .access_token // empty')
if [[ -z "$TOKEN" || "$TOKEN" == "null" ]]; then
  echo "Login falhou (verifique email/senha e role ADMIN):" >&2
  echo "$LOGIN_JSON" | jq . >&2
  exit 1
fi
echo "Token OK (${#TOKEN} chars)"

BASE_LAT="-20.5386"
BASE_LNG="-47.4008"
STEP_DIST="${BOT_PAN_SIM_STEP_DEG:-0.0015}"

echo "==> Enviando $POINTS posicoes a cada ${INTERVAL}s (estacao $STATION_ID)"
echo "    Abra Eventos ao Vivo no painel — polling do mapa ~15s"
echo "    Cada passo altera lat e lng com novo vetor de direcao (passo=${STEP_DIST}°)"

CURRENT_LAT="$BASE_LAT"
CURRENT_LNG="$BASE_LNG"

for i in $(seq 0 $((POINTS - 1))); do
  if [[ "$i" -gt 0 ]]; then
    read -r CURRENT_LAT CURRENT_LNG <<< "$(awk -v lat="$CURRENT_LAT" -v lng="$CURRENT_LNG" \
      -v step_idx="$i" -v dist="$STEP_DIST" '
      BEGIN {
        # angulo diferente a cada movimento (espiral pelo angulo dourado)
        angle_deg = (step_idx * 137.508) % 360
        rad = angle_deg * 3.141592653589793 / 180
        dlat = dist * sin(rad)
        dlng = dist * cos(rad)
        lat += dlat
        lng += dlng
        printf "%.6f %.6f", lat, lng
      }')"
  fi

  BODY=$(jq -nc --argjson lat "$CURRENT_LAT" --argjson lng "$CURRENT_LNG" '{latitude: $lat, longitude: $lng}')
  RESP=$(curl -sS -w "\nHTTP:%{http_code}" -X POST "$API/stations/$STATION_ID/position" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "$BODY")
  HTTP=$(echo "$RESP" | tail -1 | sed 's/HTTP://')
  JSON=$(echo "$RESP" | sed '$d')
  if [[ "$i" -eq 0 ]]; then
    echo "Ponto $((i + 1))/$POINTS lat=$CURRENT_LAT lng=$CURRENT_LNG (origem) → HTTP $HTTP"
  else
    echo "Ponto $((i + 1))/$POINTS lat=$CURRENT_LAT lng=$CURRENT_LNG → HTTP $HTTP"
  fi
  if [[ "$HTTP" != "201" && "$HTTP" != "200" ]]; then
    echo "$JSON" | jq . >&2
    exit 1
  fi
  if [[ "$i" -lt $((POINTS - 1)) ]]; then
    sleep "$INTERVAL"
  fi
done

echo "Concluido. Trilha aparece apos 2+ pontos no mapa ao vivo."
