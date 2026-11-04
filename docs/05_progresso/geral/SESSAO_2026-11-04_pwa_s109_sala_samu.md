# Sessão — F2.S109 sala, saúde e chat SAMU na PWA

- **Data:** 04/11/2026
- **Plano:** Linha 9 `pwa_paliativo_pre_ios-28_10_26-11_21.md`

## Sumário executivo

Fechou **F2.S109 `[x]`** (P1–P4). Também hotfix de Alertas recebidos (detalhe embutido + áudio) e pendência de mapa.

## Commits da sessão (trecho S109)

| SHA | Mensagem |
|-----|----------|
| `3e4a7d1` | chat sala, áudio e detalhe embutido (P2/P3 + refinements) |
| `592c5a5` | modo saúde no disparo (P1) |
| `b87c580` | chat SAMU fail-closed (P4) |
| `320e53e` | (manhã) título VitaGuard / Calorias Fácil |

## Entrega

1. **P1** — `user.service` HEALTH/BOTH → `eventType`/`triggerMode` HEALTH; rótulos na home.
2. **P2/P3** — aba Chat, salas, `EventRoomPanel`; chat embutido em recebidos e home.
3. **P4** — bloco SAMU via `useSamuCapabilities` + `SamuCruActions`; sem capability, só sala + aviso.
4. Alertas recebidos: sem “Abrir detalhe”; áudio autenticado; ack com feedback.
5. **PEND-20261104-001** — Mostrar no mapa (aberto).

## Problemas

- Cuidador não usa `acknowledge-alert` (só contato); usa sala/áudio.
- Título de atalho PWA instalado pode exigir reinstalação do atalho (cache do manifest).

## Próximas ações

1. **F2.S110.P1** — modo cuidador no browser.
2. **PEND-20261104-001** — mapa em Alertas recebidos.
3. Servidor: `git pull` + `docker compose up -d --build` (pelo menos `frontend`).

## Deploy

- Push `origin/main`; rebuild Docker no VM067.
