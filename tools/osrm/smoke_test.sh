#!/usr/bin/env bash
# Smoke OSRM (R1.P4) — 10 pares no raio 110 km de Franca. Sem k6.
# Uso: OSRM_BASE_URL=http://127.0.0.1:5000 ./tools/osrm/smoke_test.sh
set -euo pipefail

BASE="${OSRM_BASE_URL:-http://127.0.0.1:5000}"
# lng,lat (ordem OSRM) — todos dentro do círculo 110 km
PTS=(
  "-47.4008,-20.5386"
  "-47.4100,-20.5500"
  "-47.3900,-20.5200"
  "-47.4500,-20.4800"
  "-47.3500,-20.5800"
  "-47.7800,-20.3400"
  "-47.4200,-20.0800"
  "-47.5850,-20.8910"
  "-47.2500,-20.6000"
  "-47.5500,-20.4000"
)

fail=0
echo "== nearest centro =="
body="$(curl -sf "${BASE}/nearest/v1/driving/${PTS[0]}")"
echo "$body" | grep -q '"code":"Ok"' || { echo "FAIL nearest"; echo "$body"; fail=1; }

echo "== 10 rotas (pares consecutivos) =="
n=${#PTS[@]}
for i in "${!PTS[@]}"; do
  a="${PTS[$i]}"
  b="${PTS[$(( (i + 1) % n ))]}"
  url="${BASE}/route/v1/driving/${a};${b}?overview=false"
  body="$(curl -sf "$url" || true)"
  if echo "$body" | grep -q '"code":"Ok"'; then
    echo "OK  $a -> $b"
  else
    echo "FAIL $a -> $b"
    echo "$body" | head -c 400
    echo
    fail=1
  fi
done

if [[ "$fail" -ne 0 ]]; then
  echo "SMOKE_FAIL"
  exit 1
fi
echo "SMOKE_OK"
exit 0
