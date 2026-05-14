#!/usr/bin/env bash
set -euo pipefail

# Teste do ciclo de envio de eventos de pânico e reconhecimento PanicEventReadReceipt
# Requer backend rodando em http://localhost:3690

BASE_URL="http://localhost:3690"
SUF=$(date +%s)

owner_email="owner+${SUF}@example.com"
owner_cpf=$(python3 - <<'PY'
import random
print(''.join(str(random.randint(0,9)) for _ in range(11)))
PY
)
owner_name="Owner ${SUF}"
owner_pass="password123"

contact_email="contact+${SUF}@example.com"
contact_cpf=$(python3 - <<'PY'
import random
print(''.join(str(random.randint(0,9)) for _ in range(11)))
PY
)
contact_name="Contact ${SUF}"
contact_pass="password123"

echo "1) Autenticando como admin para criar usuários..."
# Tenta senha conhecida 'admin123' primeiro, depois fallback para 'admin'
admin_login=$(curl -s -X POST "$BASE_URL/auth/login" -H 'Content-Type: application/json' -d '{"email":"admin@admin.admin","password":"admin123"}')
admin_token=$(echo "$admin_login" | python3 -c "import sys,json;print(json.load(sys.stdin).get('accessToken',''))")
if [ -z "$admin_token" ]; then
  admin_login=$(curl -s -X POST "$BASE_URL/auth/login" -H 'Content-Type: application/json' -d '{"email":"admin@admin.admin","password":"admin"}')
  admin_token=$(echo "$admin_login" | python3 -c "import sys,json;print(json.load(sys.stdin).get('accessToken',''))")
fi
if [ -z "$admin_token" ]; then echo "Falha ao autenticar admin: $admin_login"; exit 1; fi

echo "2) Admin cria owner e contact via /users..."
owner_create=$(curl -s -X POST "$BASE_URL/users" -H "Authorization: Bearer $admin_token" -H 'Content-Type: application/json' -d \
  "{\"name\":\"$owner_name\",\"email\":\"$owner_email\",\"cpf\":\"$owner_cpf\",\"password\":\"$owner_pass\",\"accountStatus\":\"ACTIVE\",\"registrationSource\":\"ASSISTED_PANEL\"}")
echo "  owner created: $owner_create"

contact_create=$(curl -s -X POST "$BASE_URL/users" -H "Authorization: Bearer $admin_token" -H 'Content-Type: application/json' -d \
  "{\"name\":\"$contact_name\",\"email\":\"$contact_email\",\"cpf\":\"$contact_cpf\",\"password\":\"$contact_pass\",\"accountStatus\":\"ACTIVE\",\"registrationSource\":\"ASSISTED_PANEL\"}")
echo "  contact created: $contact_create"

echo "3) Login owner and contact to get tokens..."
owner_login=$(curl -s -X POST "$BASE_URL/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$owner_email\",\"password\":\"$owner_pass\"}")
owner_token=$(echo "$owner_login" | python3 -c "import sys,json;print(json.load(sys.stdin).get('accessToken',''))")
if [ -z "$owner_token" ]; then echo "Falha login owner: $owner_login"; exit 1; fi
owner_me=$(curl -s -X GET "$BASE_URL/auth/me" -H "Authorization: Bearer $owner_token")
owner_id=$(echo "$owner_me" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
echo "  owner_id=$owner_id"

contact_login=$(curl -s -X POST "$BASE_URL/auth/login" -H 'Content-Type: application/json' -d "{\"email\":\"$contact_email\",\"password\":\"$contact_pass\"}")
contact_token=$(echo "$contact_login" | python3 -c "import sys,json;print(json.load(sys.stdin).get('accessToken',''))")
if [ -z "$contact_token" ]; then echo "Falha login contact: $contact_login"; exit 1; fi
contact_me=$(curl -s -X GET "$BASE_URL/auth/me" -H "Authorization: Bearer $contact_token")
contact_id=$(echo "$contact_me" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
echo "  contact_id=$contact_id"

echo "3) Owner cria contato de emergencia vinculado ao contact..."
create_contact_response=$(curl -s -X POST "$BASE_URL/contacts" -H "Authorization: Bearer $owner_token" -H 'Content-Type: application/json' -d \
  "{\"name\":\"$contact_name\",\"cpf\":\"$contact_cpf\",\"email\":\"$contact_email\",\"contactUserId\":\"$contact_id\"}")
echo "  contato criado: $create_contact_response"

echo "4) Contact registra device token Expo (simulado)..."
expo_token="ExpoPushToken[xxxxxxxxxxxxxxxxxxxxxx${SUF}]"
# platform deve ser 'android', 'ios' ou 'web' conforme validação do backend
# Permite sobrescrever token e plataforma via variáveis de ambiente para testes com dispositivos reais
use_token="${CONTACT_DEVICE_TOKEN:-$expo_token}"
use_platform="${CONTACT_DEVICE_PLATFORM:-android}"
reg_token_resp=$(curl -s -X POST "$BASE_URL/device-tokens" -H "Authorization: Bearer $contact_token" -H 'Content-Type: application/json' -d \
  "{\"ownerType\":\"USER\",\"ownerId\":\"$contact_id\",\"platform\":\"$use_platform\",\"token\":\"$use_token\"}")
echo "  device token registrado: $reg_token_resp"

echo "5) Owner cria evento de pânico (POST /panic-events)..."
now_iso=$(date -u +%Y-%m-%dT%H:%M:%SZ)
panic_resp=$(curl -s -X POST "$BASE_URL/panic-events" -H "Authorization: Bearer $owner_token" -H 'Content-Type: application/json' -d \
  "{\"latitude\":-23.55,\"longitude\":-46.63,\"accuracyM\":5,\"capturedAt\":\"$now_iso\",\"eventType\":\"PANIC\"}")
echo "  panic created: $panic_resp"
panic_id=$(echo "$panic_resp" | python3 -c "import sys,json;print(json.load(sys.stdin).get('id',''))")
if [ -z "$panic_id" ]; then echo "Falha ao criar panic event"; exit 1; fi

echo "6) Aguardar 3s para processamentos assíncronos..."
sleep 3

echo "7) Owner consulta logs de notificacao para o evento..."
# endpoint correto de notificacoes expostas no backend: /notifications/logs
logs=$(curl -s -X GET "$BASE_URL/notifications/logs?panicEventId=$panic_id" -H "Authorization: Bearer $owner_token")
echo "  logs: $logs"

echo "8) Contact marca evento como lido (POST /panic-events/:id/read)..."
mark_read=$(curl -s -X POST "$BASE_URL/panic-events/$panic_id/read" -H "Authorization: Bearer $contact_token")
echo "  mark read response: $mark_read"

echo "9) Owner verifica notification-status (read receipts)..."
status=$(curl -s -X GET "$BASE_URL/panic-events/$panic_id/notification-status" -H "Authorization: Bearer $owner_token")
echo "  notification status: $status"

echo "Teste concluído."
