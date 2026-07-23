# Plano launcher flutuante — Android (APK)

**Data:** 30/06/26 · atualizado 01/07/26  
**Escopo:** Rastreio (P7.1) + Usuario/Contato (P7.2)  
**iOS:** backlog (atalho/widget — sem overlay equivalente)

---

## Objetivo

Icone/bolha sobre outras apps para abrir rapidamente funcoes criticas (rastreio GPS, panico, alertas recebidos).

---

## Base existente

- Permissao `SYSTEM_ALERT_WINDOW` em `apps/mobile/app.config.js`
- Modulo nativo `TrackerBubble` (`TrackerBubbleManager.kt`) — estilos: `tracker`, `vitaguard`, `disguised`, `contact`
- FGS de GPS em `station-tracking/task.ts` — **nao substituir**; bolha e atalho de UX
- Restauracao em `SCREEN_ON` / `USER_PRESENT` / `SCREEN_OFF` (`TrackerBubbleLifecycle.kt`)
- **FGS atalho** (`FloatingBubbleForegroundService.kt`) — usuario/contato (sem GPS FGS); mantem processo vivo com tela bloqueada

---

## P7.1 — Rastreio (estacao movel)

| Item | Status |
|------|--------|
| 7.1.a–e | ✅ vc46 |
| QA bolha tela bloqueada | ✅ device (01/07) |
| QA GPS tela bloqueada | ⏳ Q1–Q5 |

Configuracoes: `(station-tracker)/settings.tsx` · bolha estilo `tracker` · deep link `station-tracker`

---

## P7.2 — Usuario / Contato (tabs)

| Item | Entrega | Status |
|------|---------|--------|
| 7.2.a | Toggle modo flutuante em Configuracoes (perfil) | ✅ codigo vc47 |
| 7.2.b | Usuario emissor: bolha abre `/(tabs)` (panico) | ✅ |
| 7.2.c | Contato: bolha abre `/(tabs)/received` | ✅ |
| 7.2.d | Modo discreto: bolha **camuflada** (icone `kcal`, verde) | ✅ |
| 7.2.e | Modo padrao: bolha VitaGuard (azul) | ✅ |
| 7.2.f | QA device usuario + contato | ✅ device (01/07, vc47) |

**Arquivos:** `lib/user-floating-bubble*.ts`, `lib/user-floating-lifecycle.ts`, `lib/camouflage-copy.ts`, `profile.tsx`

---

## Camuflagem — simulacro calorias (modo discreto)

Substitui simulacro anterior de pizzaria por app **Calorias Facil**:

| Antes (pizza) | Depois (calorias) |
|---------------|-------------------|
| Pizzaria Express | Calorias Facil |
| Confirmar pedido | Registrar refeicao |
| Status do pedido | Historico do dia |
| Tab Pedidos / icone pizza | Tab Calorias / icone nutrition |

Bolha flutuante no modo discreto: circulo verde com texto **kcal** (nao exibe marca VitaGuard).

Textos centralizados em `lib/camouflage-copy.ts`.

---

## P6 — Pre-requisito (config rastreio)

Tela `(station-tracker)/settings.tsx` — permissoes, toggle flutuante, logout.

---

## QA

**Versao operacional:** vc47 (01/07/26) — **flutuantes OK** em device real (rastreio, usuario emissor, contato, camuflagem kcal, retorno apos desbloqueio).

### Resultados confirmados (01/07/26)

| Escopo | APK | Resultado |
|--------|-----|-----------|
| Bolha rastreio + tela bloqueada | vc46+ | ✅ |
| Bolha usuario/contato + camuflagem | vc47 | ✅ |
| GPS rastreio tela bloqueada / deslocamento | vc49 | ⏳ Q1–Q5 |
| Fix FGS location so inicia em foreground (Android 12+) | vc49 | ✅ |

Matriz P7.2:

| # | Perfil | Flutuante | Camuflagem | Resultado |
|---|--------|-----------|------------|-----------|
| **U1** | Usuario emissor | ON | OFF | ✅ |
| **U2** | Usuario emissor | ON | ON (kcal) | ✅ |
| **U3** | Contato | ON | — | ✅ |
| **U4** | Ambos | ON | — | ✅ desbloqueio |

Matriz P7.1 GPS (pendente): Q1–Q5 — registro e deslocamento com tela bloqueada / app recentes.

---

## Procedimento operacional — rastreio + bolha (SAMU)

Documento canonico: [Refinamentos gerais P7](../geral/Refinamentos%20gerais%20Jun26.md#procedimento-operacional--rastreio--bolha-samu).

Resumo:

1. **Iniciar rastreio** com app em primeiro plano; confirmar notificacao **"VitaGuard — Rastreador"**.
2. Bolha + minimizar = OK para envio continuo; **nao** fechar nos recentes durante a viagem.
3. **Apos reboot ou kill:** abrir o app → GPS religa (vc49) → bolha reaparece se toggle ON.

| Cenario | GPS ativo? |
|---------|------------|
| Minimizar + bolha | Sim (se FGS ja iniciado) |
| Kill nos recentes | Nao — ate reabrir app |
| Reboot sem abrir app | Nao |
| Reboot + abrir app | Sim apos reconcile |
