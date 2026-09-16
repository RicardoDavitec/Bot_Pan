# Runbook — OSRM snap (Bot_Pan)

> Dono do container OSRM: stack **SAMU** (`samu-osrm`). Bot_Pan e cliente.

## Saude

```bash
curl -fsS http://127.0.0.1:3690/health | jq .snap
OSRM_BASE_URL=http://127.0.0.1:5000 ./tools/osrm/smoke_test.sh
```

Esperado em canario: `backend=auto`, `osrm=up`, `circuit=closed`, `cache=memory`.

## Rollback (<= 15 min)

1. No `.env` do Bot_Pan: `SNAP_BACKEND=raw`
2. `docker compose up -d --force-recreate backend`
3. Confirmar `/health.snap.backend=raw` e POST de posicao com `snapSource=raw_gps`
4. **Nao** ligar `GOOGLE_ROADS_API_ENABLED=true`

## OSRM down

- Se `samu-osrm` parado: Bot_Pan grava GPS cru (APK continua).
- Subir OSRM pela stack SAMU; circuito half-open em ~60 s.

## Contatos

Plantao TI / operador VM067. Webhook opcional: `SNAP_ALERT_WEBHOOK_URL`.
