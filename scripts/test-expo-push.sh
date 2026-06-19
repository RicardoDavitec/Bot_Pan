#!/usr/bin/env bash
# Envia push de teste via Expo Push API (validar token + FCM no dispositivo).
# Uso: ./scripts/test-expo-push.sh 'ExponentPushToken[xxxx]' [panicEventId]
set -euo pipefail

TOKEN="${1:-}"
EVENT_ID="${2:-test-push-$(date +%s)}"

if [ -z "$TOKEN" ]; then
  echo "Uso: $0 'ExponentPushToken[...]' [panicEventId]" >&2
  exit 1
fi

# Data-only (primario) + hibrido fallback — Plano G (igual backend vc33).
BODY=$(cat <<EOF
[
  {
    "to": "$TOKEN",
    "priority": "high",
    "_contentAvailable": true,
    "android": {
      "channelId": "emergency-alerts-v3",
      "priority": "max"
    },
    "data": {
      "title": "Alerta de panico",
      "message": "Teste push VitaGuard — toque para abrir",
      "sound": "emergency_alarm",
      "channelId": "emergency-alerts-v3",
      "autoDismiss": "false",
      "sticky": "true",
      "vibrate": "[0,500,250,500,250,800,250,800]",
      "type": "panic_alert",
      "tag": "panic-$EVENT_ID",
      "panicEventId": "$EVENT_ID",
      "eventType": "PANIC",
      "ownerName": "Teste Push",
      "ownerPhone": "",
      "latitude": "-20.5386",
      "longitude": "-47.4009",
      "address": "Teste FCM"
    }
  },
  {
    "to": "$TOKEN",
    "title": "Alerta de panico",
    "body": "Teste push VitaGuard — toque para abrir",
    "sound": "emergency_alarm",
    "priority": "high",
    "channelId": "emergency-alerts-v3",
    "autoDismiss": false,
    "android": {
      "channelId": "emergency-alerts-v3",
      "priority": "max",
      "sound": "emergency_alarm",
      "sticky": true,
      "autoDismiss": false
    },
    "data": {
      "title": "Alerta de panico",
      "message": "Teste push VitaGuard — toque para abrir",
      "sound": "emergency_alarm",
      "channelId": "emergency-alerts-v3",
      "type": "panic_fallback",
      "tag": "panic-$EVENT_ID",
      "panicEventId": "$EVENT_ID",
      "eventType": "PANIC",
      "ownerName": "Teste Push",
      "ownerPhone": "",
      "latitude": "-20.5386",
      "longitude": "-47.4009",
      "address": "Teste FCM"
    }
  }
]
EOF
)

echo "Enviando push duplo (data-only + fallback hibrido) para ${TOKEN:0:32}..."
curl -sS -X POST 'https://exp.host/--/api/v2/push/send' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d "$BODY" | python3 -m json.tool 2>/dev/null || curl -sS -X POST 'https://exp.host/--/api/v2/push/send' \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json' \
  -d "$BODY"

echo ""
echo "Se status=ok, aguarde ~30s no celular (app morto ou minimizado)."
echo "Consulte receipt: https://docs.expo.dev/push-notifications/sending-notifications/#push-receipts"
