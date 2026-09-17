# Integração SAMU capabilities (I2)

> Fail-closed (RN-INT-04). Secret só em env. **Não** religar Roads.

## Env Bot_Pan

```env
SAMU_API_BASE_URL=http://127.0.0.1:3700
SAMU_CLIENT_ID=bot-pan
SAMU_CLIENT_SECRET=<mesmo SERVICE_CLIENT_BOT_PAN_SECRET do SAMU>
SAMU_TIMEOUT_MS=3000
```

WSL local: SAMU na porta **3700** (compose `dev`). Docker Bot_Pan na net prod: `http://samu_operacional_backend_prod:3700`.

## Endpoints

| Quem | Path | Auth |
|------|------|------|
| SAMU | `GET /integrations/bot-pan/capabilities` | M2M `capabilities:read` |
| Bot_Pan | `GET /health` → `samuIntegration: "off"\|"on"` | público, sem PII |
| Bot_Pan | `GET /integrations/samu/capabilities` | JWT usuário Bot_Pan |

Cache servidor ≤ 60 s. Timeout/401/5xx/JSON inválido = off. Sem persistir “última vez on”.
