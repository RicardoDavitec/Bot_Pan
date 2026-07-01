# Plano launcher flutuante — Android (APK)

**Data:** 30/06/26  
**Escopo 1ª fase:** modo Rastreio (estacao movel)  
**iOS:** backlog (atalho/widget — sem overlay equivalente)

---

## Objetivo

Icone/bolha sobre outras apps para abrir rapidamente o rastreador GPS enquanto o rastreio estiver ativo.

---

## Base existente

- Permissao `SYSTEM_ALERT_WINDOW` em `apps/mobile/app.config.js`
- Modulo nativo `OverlayPermissionModule.kt` (verifica overlay, abre settings) — hoje usado para panico/FSI
- FGS de GPS em `station-tracking/task.ts` — **nao substituir**; bolha e atalho de UX

---

## P7.1 — Rastreio (1ª entrega)

| Item | Entrega |
|------|---------|
| 7.1.a | Servico Android overlay (`WindowManager`) ou extensao do plugin |
| 7.1.b | Bolha visivel apenas com rastreio **ativo** |
| 7.1.c | Toque abre `/(station-tracker)` |
| 7.1.d | Toggle bolha em Configuracoes do rastreio (ver P6) |
| 7.1.e | Guia fabricantes (Xiaomi/Samsung) para permissao overlay |

**Arquivos previstos:** plugin `with-station-tracker-bubble.js`, Kotlin `TrackerBubble*.kt`, tela `(station-tracker)/settings.tsx`

**Implementado (30/06):** bolha arrastavel canto inferior direito; visivel com rastreio ativo + toggle ligado; padrao toggle desligado; APK vc45.

**Correcao (01/07):** vc46 — restauracao da bolha em `SCREEN_ON`/`USER_PRESENT`; wake lock parcial durante rastreio; reconciliacao ao desbloquear; permissao otimizacao de bateria nas configuracoes.

---

## P7.2 — Usuario/Contato (fase 2)

Bolha na home para acionar panico — PoC separado (risco UX/regulatorio).

---

## P6 — Pre-requisito (config rastreio)

Tela `(station-tracker)/settings.tsx` — **implementada**:

- Permissoes: localizacao foreground/background, notificacoes, overlay
- Toggle modo flutuante (padrao desligado)
- Logout (`auth.logout` + `stopStationTracking` + ocultar bolha)

---

## QA

- Device Android real (nao emulador only)
- Rastreio ativo + bolha + app em segundo plano
- APK vc45+ apos implementacao nativa

Ver: [Refinamentos gerais Jun26](../geral/Refinamentos%20gerais%20Jun26.md) secoes P6 e P7.


