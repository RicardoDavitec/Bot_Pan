# TENTATIVA 2026-05-15 — Web Admin "Eventos ao Vivo" em fallback polling

## Tentativa executada
- Diagnostico do erro visual no painel: badge `Polling (SSE indisponivel)`.
- Validacao do endpoint SSE com token admin real:
  - `GET /panic-events/stream?token=...`
  - `GET /api/panic-events/stream?token=...`

## Falha ou resultado observado
- Antes do ajuste, `GET /panic-events/stream?token=...` retornava `404 Not Found`.
- Causa raiz: rota dinamica `@Get(':id')` no `panic-events.controller.ts` interceptava o path `stream`.
- Efeito no frontend: EventSource falhava, acumulava tentativas e entrava em fallback de polling.

## Mudanca aplicada
1. Backend
- Arquivo: `apps/backend/src/panic-events/panic-events.controller.ts`
- Ajuste: mover `@Sse('stream')` para antes da rota dinamica `@Get(':id')`.

2. Frontend
- Arquivo: `apps/web/src/pages/admin/admin-events-page.tsx`
- Ajustes de resiliencia SSE:
  - evitar conectar sem `accessToken`;
  - limpar `fallbackPolling` no `onopen`;
  - continuar tentando reconexao SSE mesmo apos entrar em fallback;
  - correcoes de tipagem TS para token.

## Validacao
- `GET /panic-events/stream?token=...` => `HTTP/1.1 200 OK` + `Content-Type: text/event-stream`.
- `GET /api/panic-events/stream?token=...` => `HTTP/1.1 200 OK` + `Content-Type: text/event-stream`.
- Containers backend/frontend reconstruidos e saudaveis apos ajuste.

## Proximo item do plano/checklist
- Reabrir painel admin em `Eventos ao Vivo` e confirmar badge `Conectado` em tempo real.
- Se necessario, monitorar estabilidade do SSE por alguns minutos e ajustar timeout/proxy buffering.
