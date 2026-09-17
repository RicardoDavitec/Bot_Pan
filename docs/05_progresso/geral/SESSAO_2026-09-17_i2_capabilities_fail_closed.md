# Sessão 2026-09-17 — I2 capabilities SAMU fail-closed

> Encerrada: 17/09/2026 10:28 · Branch: `main`  
> Plano (vive no SAMU): linha 3 I2 · commits `2367a5d` (P1) · `5c8efc3` (P2)

## Sumário executivo

Cliente M2M SAMU no backend, `samuIntegration` no `/health`, badge admin, e UI SOS/chat/192 só se o SAMU autorizar. Default off.

## Commits

| Hash | Item |
|------|------|
| `2367a5d` | **I2.P1** cliente + health + badge |
| `5c8efc3` | **I2.P2** `SamuCruActions` web/APK |
| *(este)* | SESSAO |

## Testes

- Jest 8/8. Vite build OK. Docker backend+frontend Built.
- `/health` → `samuIntegration: off`. Capabilities JWT → 401 sem token.

## Próximo

I3 no SAMU (importar evento TARM). Não religar Roads.
