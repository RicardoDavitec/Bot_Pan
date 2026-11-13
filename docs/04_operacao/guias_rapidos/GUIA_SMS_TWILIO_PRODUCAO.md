# Guia — SMS Twilio em producao (Fase 2.3)

## Sumario executivo

O canal padrao de SMS e o celular com chip Algar, configurado em Configuracoes. A Twilio ficou como alternativa: entra se o painel marcar "Se o celular falhar, enviar pela Twilio", se o canal padrao for Twilio, ou enquanto a URL do celular ainda estiver vazia. Este guia cobre so a alternativa. O chip esta em [`GUIA_SMS_CHIP_ALGAR.md`](GUIA_SMS_CHIP_ALGAR.md).

O backend envia SMS em dois momentos: **imediato** (`SMS_IMMEDIATE` ao criar panico) e **escalonamento SLA** (90s panico / 180s saude sem `readReceipt`). Falhas da Twilio em producao costumam ser **`.env` desatualizado** ou **Messaging Service mal configurado** (HTTP 400).

## Variaveis de ambiente

| Variavel | Obrigatoria | Descricao |
|----------|-------------|-----------|
| `SMS_ENABLED` | Sim | `true` para enviar |
| `SMS_ACCOUNT_SID` | Sim | SID da conta Twilio (`AC...`) |
| `SMS_AUTH_TOKEN` | Sim | Auth Token da conta |
| `SMS_MESSAGING_SERVICE_SID` | Sim | Messaging Service (`MG...`) |

Referencia: `.env.example` e `docker-compose.yml` (servico `backend`).

## Checklist Twilio Console

1. **Conta ativa** — status `active` (nao suspended).
2. **Messaging Service** (`MG...`):
   - Pelo menos **um numero remetente** ou **Sender Pool** associado.
   - Geo Permissions: **Brazil** habilitado para SMS.
3. **Conta Trial** (se aplicavel):
   - Numeros destino precisam estar em **Verified Caller IDs**.
   - Erro tipico: `21608` — numero nao verificado.
4. **Numeros destino** no Bot_Pan:
   - Contatos com telefone valido (10–11 digitos BR) em `EmergencyContact.phone` ou `User.phone` (Fase 10.1).

## Validacao no servidor

```bash
cd ~/Bot_Pan

# 1. Credenciais carregadas no container
docker-compose exec -T backend printenv | grep -E '^SMS_'

# 2. Dry-run (autenticacao + Messaging Service SID)
./scripts/test_sms_twilio.sh --env-file .env

# 3. Envio real (substituir numero)
./scripts/test_sms_twilio.sh --env-file .env --send --to +5516999999999

# 4. Health check
curl -fsS http://localhost:3690/health
# sms.twilioReady true quando SMS_ENABLED=true e credenciais presentes
# sms.ready true quando o canal efetivo (chip ou Twilio) pode enviar
```

## Erros comuns no DBeaver

| error | Causa provavel | Acao |
|-------|----------------|------|
| `sms_gateway_not_configured` | `SMS_ENABLED=false` ou credencial ausente no container | Conferir `.env` + `docker-compose up -d backend` |
| `sms_no_valid_phone` | Telefone ausente, placeholder (`0000000000`) ou invalido no contato/User | Revisar cadastro contato (Fase 10.1) |
| `sms_gateway_http_400:21608` | Trial — destino nao verificado | Verificar numero no Console Twilio |
| `sms_gateway_http_400:21703` | Messaging Service sem remetente | Adicionar numero ao Service |
| `sms_gateway_http_400:21211` | Numero `To` invalido | Normalizar telefone BR |

Logs backend:

```bash
docker-compose logs --no-color --tail=100 backend | grep -i twilio
```

## QA Fase 2.3 (DBeaver)

### 2.3.d — SMS imediato

1. Disparar panico de teste com contato que tenha telefone valido.
2. Consultar:

```sql
SELECT attempt_type, success, error, receipt_details, created_at
FROM "PanicNotificationLog"
WHERE attempt_type = 'SMS_IMMEDIATE'
ORDER BY created_at DESC
LIMIT 5;
```

Esperado: `success = true`, `error` nulo, `providerMessageId` preenchido em `receipt_details`.

### 2.3.e — Escalonamento SLA 90s

1. Disparar panico; **nao** reconhecer como contato.
2. Aguardar SLA (padrao 90s panico — ver Admin → Configuracoes).
3. Consultar:

```sql
SELECT stage, status, error, target_phone, details, created_at
FROM "PanicEscalationLog"
WHERE channel = 'SMS'
ORDER BY created_at DESC
LIMIT 10;
```

Esperado: `stage = 'SMS_ATTEMPT'`, `status = 'SENT'` (ou `SLA_DUE` + `SMS_ATTEMPT` na sequencia).

## Referencias

- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)
- [`GUIA_DEPLOY_SERVIDOR_172_21_31_167.md`](../05-gestao-projeto/infra/GUIA_DEPLOY_SERVIDOR_172_21_31_167.md)
- Script: `scripts/test_sms_twilio.sh`
