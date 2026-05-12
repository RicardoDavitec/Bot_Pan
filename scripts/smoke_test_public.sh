#!/usr/bin/env bash
set -eu

# Smoke test script for public host
# Usage:
#   HOST=https://example.com ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=adminpass ./scripts/smoke_test_public.sh
# or
#   ./scripts/smoke_test_public.sh https://example.com

HOST=${HOST:-${1:-}}
if [ -z "$HOST" ]; then
  echo "Usage: HOST=https://host ./scripts/smoke_test_public.sh or ./scripts/smoke_test_public.sh https://host" >&2
  exit 2
fi

API_PREFIX=${API_PREFIX:-}
if [ -z "$API_PREFIX" ]; then
  DIRECT_CONTENT_TYPE=$(curl -sI "$HOST/health" 2>/dev/null | tr -d '\r' | awk -F': ' 'tolower($1)=="content-type" { print tolower($2); exit }')
  PROXY_STATUS=$(curl -s -o /dev/null -w '%{http_code}' "$HOST/api/health" 2>/dev/null || true)

  if echo "$DIRECT_CONTENT_TYPE" | grep -q 'application/json'; then
    API_PREFIX=""
  elif [ "$PROXY_STATUS" = "200" ]; then
    API_PREFIX="/api"
  else
    API_PREFIX=""
  fi
fi

JQ=$(command -v jq || true)
if [ -z "$JQ" ]; then
  echo "Warning: jq not found; outputs will be raw JSON" >&2
fi

echo "Running smoke tests against $HOST (api prefix: ${API_PREFIX:-<none>})"

http() {
  local method=${1:-GET}
  local path=${2:-/}
  local data=${3:-}
  local token=${4:-}
  local url="$HOST$API_PREFIX$path"

  local hdr=( -s -w "\n%{http_code}" )
  if [ -n "$token" ]; then
    hdr+=( -H "Authorization: Bearer $token" )
  fi
  if [ -n "$data" ]; then
    hdr+=( -H "Content-Type: application/json" -d "$data" )
  fi

  curl -X "$method" "${hdr[@]}" "$url"
}

check_health() {
  echo "-> GET /health"
  http GET /health | { sed -n '1p'; sed -n '2p' ; }
}

random_digits() { shuf -i 10000000000-99999999999 -n 1; }

TIMESTAMP=$(date +%s)
TEST_EMAIL="smoke+${TIMESTAMP}@example.com"
TEST_CPF=$(random_digits)

echo "Creating test user: $TEST_EMAIL / cpf $TEST_CPF"
REG_PAYLOAD=$(cat <<EOF
{"email":"$TEST_EMAIL","cpf":"$TEST_CPF","name":"Smoke Test","password":"senha1234","supportOnly":false,"contactCpfs":[]}
EOF
)

echo "-> POST /auth/register"
REG_RES=$(http POST /auth/register "$REG_PAYLOAD")
REG_BODY=$(echo "$REG_RES" | sed -n '1p')
REG_STATUS=$(echo "$REG_RES" | sed -n '2p')
echo "status: $REG_STATUS"
if [ "$REG_STATUS" != "201" ]; then
  echo "Register failed:"; echo "$REG_BODY"; exit 3
fi

SKIP_AUTH_TESTS=0

if [ -n "$JQ" ]; then
  ACCESS_TOKEN=$(echo "$REG_BODY" | jq -r '.accessToken')
  REFRESH_TOKEN=$(echo "$REG_BODY" | jq -r '.refreshToken')
else
  ACCESS_TOKEN=""
fi

if [ -z "$ACCESS_TOKEN" ]; then
  echo "Falling back to login to obtain token"
  LOGIN_PAYLOAD=$(cat <<EOF
{"email":"$TEST_EMAIL","password":"senha1234"}
EOF
)
  LOGIN_RES=$(http POST /auth/login "$LOGIN_PAYLOAD")
  LOGIN_BODY=$(echo "$LOGIN_RES" | sed -n '1p')
  LOGIN_STATUS=$(echo "$LOGIN_RES" | sed -n '2p')
  echo "status: $LOGIN_STATUS"
  if [ "$LOGIN_STATUS" = "201" ]; then
    if [ -n "$JQ" ]; then ACCESS_TOKEN=$(echo "$LOGIN_BODY" | jq -r '.accessToken'); fi
  elif [ "$LOGIN_STATUS" = "401" ] && echo "$LOGIN_BODY" | grep -qi "pendente"; then
    echo "Conta criada com status pendente. Fluxo de autenticacao sera ignorado neste smoke."
    SKIP_AUTH_TESTS=1
  else
    echo "Login failed"
    echo "$LOGIN_BODY"
    exit 4
  fi
fi

echo "User access token obtained: ${ACCESS_TOKEN:+(present)}"

if [ "$SKIP_AUTH_TESTS" = "1" ]; then
  echo "Smoke tests finished (partial): cadastro pendente validado com sucesso."
  exit 0
fi

echo "-> GET /contacts/lookup-by-cpf/$TEST_CPF"
LUP_RES=$(http GET /contacts/lookup-by-cpf/$TEST_CPF "" "$ACCESS_TOKEN") || true
echo "$LUP_RES" | sed -n '1p'

echo "-> POST /auth/device-signin-token"
DEV_PAYLOAD=$(cat <<EOF
{"deviceIdentifier":"smoke-device-$TIMESTAMP","platform":"android","deviceName":"smoke-device"}
EOF
)
DEV_RES=$(http POST /auth/device-signin-token "$DEV_PAYLOAD" "$ACCESS_TOKEN")
DEV_BODY=$(echo "$DEV_RES" | sed -n '1p')
DEV_STATUS=$(echo "$DEV_RES" | sed -n '2p')
echo "status: $DEV_STATUS"
if [ "$DEV_STATUS" != "200" ] && [ "$DEV_STATUS" != "201" ]; then echo "device-signin-token failed"; echo "$DEV_BODY"; fi

if [ -n "$JQ" ]; then
  SIGNIN_TOKEN=$(echo "$DEV_BODY" | jq -r '.signinToken')
else
  SIGNIN_TOKEN=""
fi

if [ -n "$SIGNIN_TOKEN" ]; then
  echo "-> POST /auth/device-signin (auto-login)"
  DS_PAYLOAD=$(cat <<EOF
{"signinToken":"$SIGNIN_TOKEN"}
EOF
)
  DS_RES=$(http POST /auth/device-signin "$DS_PAYLOAD")
  echo "$DS_RES" | sed -n '1p'
fi

echo "-> POST /devices/sync"
SYNC_PAYLOAD=$(cat <<EOF
{"deviceIdentifier":"smoke-device-$TIMESTAMP","camouflageEnabled":false,"healthModeEnabled":true,"healthRiskProfile":"LOW"}
EOF
)
SYNC_RES=$(http POST /devices/sync "$SYNC_PAYLOAD" "$ACCESS_TOKEN")
echo "$SYNC_RES" | sed -n '1p'

echo "-> POST /panic-events (HEALTH)"
P_PAYLOAD=$(cat <<EOF
{"deviceIdentifier":"smoke-device-$TIMESTAMP","latitude":-23.5,"longitude":-46.6,"accuracyM":5,"capturedAt":"$(date -u +%Y-%m-%dT%H:%M:%SZ)","eventType":"HEALTH"}
EOF
)
P_RES=$(http POST /panic-events "$P_PAYLOAD" "$ACCESS_TOKEN")
echo "$P_RES" | sed -n '1p'

# Admin flow if credentials provided
if [ -n "${ADMIN_EMAIL:-}" ] && [ -n "${ADMIN_PASSWORD:-}" ]; then
  echo "Admin login as $ADMIN_EMAIL"
  ALOGIN_PAYLOAD=$(cat <<EOF
{"email":"$ADMIN_EMAIL","password":"$ADMIN_PASSWORD"}
EOF
)
  ALOGIN_RES=$(http POST /auth/login "$ALOGIN_PAYLOAD")
  ALOGIN_BODY=$(echo "$ALOGIN_RES" | sed -n '1p')
  ALOGIN_STATUS=$(echo "$ALOGIN_RES" | sed -n '2p')
  echo "admin login status: $ALOGIN_STATUS"
  if [ "$ALOGIN_STATUS" = "201" ] && [ -n "$JQ" ]; then
    ADMIN_TOKEN=$(echo "$ALOGIN_BODY" | jq -r '.accessToken')
    echo "-> GET /admin/config (admin)"
    http GET /admin/config "" "$ADMIN_TOKEN" | sed -n '1p'
    echo "-> PUT /admin/config (toggle deviceSigninTokenExpirationDays to 30)"
    http PUT /admin/config '{"deviceSigninTokenExpirationDays":30}' "$ADMIN_TOKEN" | sed -n '1p'
  else
    echo "Admin login failed or jq missing"
  fi
fi

echo "Smoke tests finished"
