# Comunicado — Rastro nas ruas (OSRM) no Eventos ao Vivo

> Destinatarios: TI / plantao · Data: 16/09/2026 · Dono OSRM: **stack SAMU** (`samu-osrm`)

## O que muda

- No mapa **Eventos ao Vivo**, unidades moveis passam a exibir **rastro alinhado as ruas** quando o GPS e gravado com OSRM.
- **Nao** usa Google Roads nem Places API.
- Se o OSRM estiver fora: o sistema grava **GPS cru** e o APK continua enviando (sem 503).

## O que nao muda

- Scopes M2M (`events:read`, `stations:read`).
- Mesas TARM/regulacao (fluxo clinico).
- Faturamento Roads: permanece **desligado**.

## Como operar

1. Saude: `curl -fsS http://127.0.0.1:3690/health` → `snap.osrm=up`, `backend=auto`.
2. Rollback (<= 15 min): `.env` → `SNAP_BACKEND=raw` → recreate backend.
3. Duvidas: FAQ [`FAQ_OSRM_SNAP.md`](./FAQ_OSRM_SNAP.md) · Runbook [`RUNBOOK_OSRM_SNAP.md`](./RUNBOOK_OSRM_SNAP.md).

## Briefing plantao (30 min)

1. Demo mapa saude/panico com trilha (5 min).
2. Mostrar health.snap e rollback (10 min).
3. FAQ rapido + contatos (10 min).
4. Perguntas (5 min).

## Mensagem curta (e-mail/WhatsApp)

> A partir de 16/09 o Bot_Pan usa OSRM compartilhado do SAMU para alinhar o rastro das unidades as ruas no Eventos ao Vivo. Sem Google Roads/Places. Se o OSRM cair, o GPS cru continua. Rollback: SNAP_BACKEND=raw. Dono do container: stack SAMU.
