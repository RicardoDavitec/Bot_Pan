#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

pass() { echo "[OK] $*"; }
fail() { echo "[FALHA] $*"; exit 1; }
warn() { echo "[AVISO] $*"; }

echo "=== Validacao local Bot_Pan ==="

test -f apps/mobile/assets/emergency_alarm.wav \
  && pass "Som de alarme mobile presente" \
  || fail "Arquivo apps/mobile/assets/emergency_alarm.wav ausente"

file apps/mobile/assets/emergency_alarm.wav | grep -q "WAVE audio" \
  && pass "Som de alarme em formato WAV valido" \
  || fail "Som de alarme com formato invalido"

(cd apps/backend && npm test -- --passWithNoTests >/dev/null) \
  && pass "Testes backend" \
  || fail "Testes backend falharam"

(cd apps/web && npm run build >/dev/null) \
  && pass "Build web" \
  || fail "Build web falhou"

(cd apps/mobile && npx tsc --noEmit >/dev/null) \
  && pass "Typecheck mobile" \
  || fail "Typecheck mobile falhou"

grep -q "proxy_buffering off" docker/frontend/nginx.conf \
  && pass "Nginx com rota SSE sem buffering" \
  || fail "Config SSE ausente em docker/frontend/nginx.conf"

grep -q "emergency_alarm" apps/backend/src/panic-events/panic-events.service.ts \
  && pass "Push Expo com som customizado" \
  || fail "Push sem som customizado no backend"

echo
echo "=== Validacao remota (opcional) ==="
echo "Execute no servidor SSH:"
echo "  cd ~/deploys/Bot_Pan"
echo "  grep -E '^SMS_' .env"
echo "  docker compose exec -T backend printenv | grep -E '^SMS_'"
  echo "  curl -fsS http://127.0.0.1:3690/health | jq .sms"
echo "  docker compose exec -T db psql -U botpan -d botpan -c \"SELECT attempt_type, success, error, created_at FROM \\\"PanicNotificationLog\\\" WHERE attempt_type LIKE 'SMS%' ORDER BY created_at DESC LIMIT 5;\""
echo
echo "Validacao local concluida."
