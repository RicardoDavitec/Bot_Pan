# Plano: Protecao OEM e alarme em background (VitaGuard)

> Criado: 14/10/2026 11:51 · Modulo: `mobile` (+ backend observabilidade) · Arquivo: `protecao_oem_alarme_background-14_10_26-11_51.md`
> Fonte: `docs/05_progresso/pendencias/Diagnostico_OEM_alarme_background_2026-10-14.md` (diagnostico aprofundado)
> Relacao: complementar a **Auditoria Corretiva F2.S122** (integridade logica do alerta). Este plano cobre a
> **cadeia fisica ate o aparelho do contato** (OEM, FSI, bateria, autostart).

## Decisao de linha (tomada 14/10/2026 12:39)

**Hibrido PO:** **B parcial + A no restante.**

| Fatia | Destino |
|-------|---------|
| **F2.S120** (hotfix mic, `.catch`, baseline Poco) + **Guia Xiaomi** | Absorvido na Auditoria como **`F2.S122.P8`** — executar na linha vigente |
| **F2.S121–F2.S123** deste plano (obs, OemSettings completo, `protection-state`, FSI fail-loud, FGS/BOOT, heartbeat) | **Linha 6 concorrente** — roda em paralelo a Auditoria F2.S122–F2.S125 |

Refs Auditoria: `auditoria_corretiva_botpan-01_10_26-10_32.md` → **F2.S122.P8**.
Nao duplicar codigo da Guia Xiaomi aqui: este plano **consome** a tela entregue em F2.S122.P8 e a evolui (estado unificado, nativo, demais OEMs).

## Objetivo

Fazer o alerta chegar e **acordar** o contato no VitaGuard com app morto, em background ou com outro app
em primeiro plano — com prioridade no laboratorio real (Poco F5 / HyperOS Android 15) e arquitetura
extensivel aos demais OEMs agressivos, sem bloquear o disparo do titular se alguma protecao faltar.

## Avaliacao de viabilidade (diagnostico → codigo)

| Achado | Veredito | Evidencia no repo |
|--------|----------|-------------------|
| 1.1 Bug precedencia `??` vs `?:` no microfone | **Confirmado + agravado** | `apps/mobile/lib/permissions.ts`: correcao sugerida foi colada a meio; `status` ficou indefinido e `canAskAgain` duplicado. Hotfix imediato (F2.S120.P1). |
| 1.2 `permissions.ts` cobre pouco | **Confirmado** | Overlay + FG location + mic. FSI/overlay de emergencia em `emergency-permissions.ts` e `full-screen-intent-permission.ts` + tela `alert-permissions.tsx` — **sem** unificacao nem OEM. |
| 1.3 Bootstrap sem `.catch` / prompt no load | **Parcial** | `register-panic-background.ts`: `bootstrap` e `registerBackgroundNotificationTask` sem catch; `getStoredUser().then(prompt…)` ja tem `.catch`. Prompt ainda pode abrir Settings cedo demais. |
| 1.4 Plugin FSI fragil (replace silencioso) | **Plausivel / alto valor** | `plugins/with-panic-lockscreen-fsi.js` — fail-loud + CI e prioridade alta (F2.S123). |
| 1.5 Padrao Overlay Kotlin reaproveitavel | **Confirmado** | `OverlayPermissionModule` via plugin — base correta para `OemSettings`. |
| Secao 2 (Android 14–16) | **Viavel e necessaria** | Manifesto ja declara FGS location/special-use; falta consolidar BG location, mic FGS e regras BOOT. |
| Secao 3 (mapa OEM) | **Viavel com corte** | Nao implementar 10 marcas no dia 1. **Xiaomi/Poco primeiro** (UAT 13–14/10); demais via JSON remoto apos telemetria (F2.S121). |
| Arquitetura L1–L6 | **Viavel se fatiada** | Manter as 6 camadas; entregar por onda com portao de teste. Evitar monólito de 10 fases. |
| Fase 8 heartbeat | **Viavel, custo backend** | Nao bloqueia o guia OEM; entra na F2.S123 apos FSI/OEM Xiaomi. |
| Fase 9 Huawei sem GMS | **Adiar** | Sem base de usuarios medida; canal alternativo e projeto proprio. |
| Fase 10 lab 6–8 + 95% piloto | **Continuo / pos-MVP** | Lab minimo agora: **Poco + 1 stock/quase-stock (Motorola ou Pixel) + 1 Samsung**. 95% e meta de homologacao, nao de S0. |
| Intents OEM / AppOps MIUI | **Best-effort** | Sem API oficial; sempre fallback `ACTION_APPLICATION_DETAILS_SETTINGS` + "Ja fiz" + teste real de alerta. |

### O que **nao** cabe neste plano

- Itens F2.S122.P1–P7 da Auditoria (visualizar≠reconhecer, SSE, SLA, etc.) — outra cadeia.
- Substituir FCM por outro push no MVP.
- Foreground Service permanente 24 h so para “segurar” o app (custo de bateria e Play).

## Otimizacao em relacao ao diagnostico (10 fases → 4 ondas)

| Diagnostico | Plano otimizado | Motivo do corte |
|-------------|-----------------|-----------------|
| Fase 0 | **F2.S120** | Hotfix + linha de base; 1 dia |
| Fase 1 | **F2.S121** (obs) | Prova causa na Poco antes de UI OEM |
| Fases 2–5 | **F2.S122** (Xiaomi-first) | Perfis + nativo + estado + guia num pacote; outras marcas = JSON |
| Fases 6–8 | **F2.S123** (blindagem + rede) | Plugin + regras 14–16 + heartbeat |
| Fases 9–10 | **Backlog / PEND** | Huawei-GMS, lab completo, Play Console, 95% |

Estimativa total MVP (F2.S120–F2.S123): **~12–15 dias uteis** de implementacao + aceite em 2–3 aparelhos — vs ~24 dias do roteiro linear de 10 fases.

## Organograma

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F2.S120 | Hotfix e linha de base | [A] | 2026-10-14 12:00 | 2026-10-15 18:00 |
| F2.S120.P1–P3 + Guia Xiaomi | Absorvido → Auditoria **F2.S122.P8** | [A] | — | — |
| F2.S121 | Observabilidade do aparelho | [ ] | 2026-12-10 10:30 | 2026-12-14 10:00 |
| F2.S121.P1 | `device-info` + deps expo-device/battery | [ ] | 2026-12-10 10:30 | 2026-12-10 14:00 |
| F2.S121.P2 | Log local de eventos de protecao | [ ] | 2026-12-11 07:30 | 2026-12-11 10:30 |
| F2.S121.P3 | ExitInfo (Kotlin) + tela Diagnostico exportavel | [ ] | 2026-12-11 10:30 | 2026-12-14 08:00 |
| F2.S121.P4 | Enviar fabricante/modelo no registro do push | [ ] | 2026-12-14 08:00 | 2026-12-14 10:00 |
| F2.S122 | Protecao Xiaomi-first (L2–L5) | [ ] | 2026-12-14 10:00 | 2026-12-16 16:00 |
| F2.S122.P1 | Perfis OEM embutidos + generico | [ ] | 2026-12-14 10:00 | 2026-12-14 13:30 |
| F2.S122.P2 | Modulo nativo OemSettings | [~] | 2026-12-14 13:30 | 2026-12-15 13:30 |
| F2.S122.P3 | Maquina `protection-state` unificada | [ ] | 2026-12-15 13:30 | 2026-12-16 11:00 |
| F2.S122.P4 | UI guia Xiaomi MVP | [A] | — | — |
| F2.S122.P5 | Evoluir UI multi-OEM | [ ] | 2026-12-16 11:00 | 2026-12-16 16:00 |
| F2.S123 | Blindagem FSI, Android 14–16 e heartbeat | [ ] | 2026-12-17 07:30 | 2026-12-18 12:30 |
| F2.S123.P1 | Plugin FSI fail-loud + canal emergencia | [ ] | 2026-12-17 07:30 | 2026-12-17 11:30 |
| F2.S123.P2 | FGS / BG location / BOOT (sem mic no boot) | [ ] | 2026-12-17 11:30 | 2026-12-18 09:30 |
| F2.S123.P3 | Heartbeat de cobertura + aviso painel | [ ] | 2026-12-18 09:30 | 2026-12-18 12:30 |

Reestimado em 27/11/2026: a fila OEM entra depois do aceite L12 **F4.S54** (10/12 10:30 em diante). A lacuna Xiaomi segue **PEND-20261015-002**. **F2.S122.P2** continua `[~]` (`real_start` 19/10); a janela nova nao apaga o inicio real.

Detalhe: [`anexos/OEM_alarme_background-14_10_26.md`](./anexos/OEM_alarme_background-14_10_26.md)

## Fases e tarefas

### F2.S120 — Hotfix e linha de base + Guia Xiaomi

- [A] **F2.S120** Absorvido na Auditoria **F2.S122.P8** (decisao hibrida 14/10/2026)
  Escopo movido: mic, `.catch`, baseline Poco, tela/guia Xiaomi (passos, abrir configuracao, Testar protecao minimo, camuflagem).
  Aceite e checkbox vivem em `auditoria_corretiva_botpan-01_10_26-10_32.md` → S2.P8.
  <!-- glpi-legacy: was="S0" -->
    <!-- glpi: code="F2.S120" plan_start="2026-10-14 12:00" plan_end="2026-10-15 18:00" real_start="2026-10-14 12:39" real_end="2026-10-14 12:39" accept_ref="auditoria F2.S122.P8" -->

  - [A] **F2.S120.P1** → Auditoria F2.S122.P8 (atomo mic)
  - [A] **F2.S120.P2** → Auditoria F2.S122.P8 (atomo catch)
  - [A] **F2.S120.P3** → Auditoria F2.S122.P8 (atomo baseline)
  - [A] **Guia Xiaomi** → Auditoria F2.S122.P8 (atomo guia) — este plano nao reabre checkbox proprio

### F2.S121 — Observabilidade do aparelho

- [ ] **F2.S121** Observabilidade do aparelho
  Provar *por que* o sistema derruba o VitaGuard na Poco (ExitInfo + log de eventos) e alimentar
  priorizacao de perfis com fabricante/modelo no backend.
  Aceite: 8 h tela bloqueada na Poco deixa log exportavel com motivo de saida ou lacuna explicita.
  <!-- glpi-legacy: was="S1" -->
    <!-- glpi: code="F2.S121" plan_start="2026-12-10 10:30" plan_end="2026-12-14 10:00" -->

  - [ ] **F2.S121.P1** `device-info` + deps
    Criterio: fabricante, marca, modelo, API, variante, versao do app; modo economia via expo-battery.
    <!-- glpi-legacy: was="S1.P1" -->
    <!-- glpi: code="F2.S121.P1" plan_start="2026-12-10 10:30" plan_end="2026-12-10 14:00" -->

  - [ ] **F2.S121.P2** Log local de eventos
    Criterio: ring buffer AsyncStorage (tamanho limitado); eventos app aberto, task registrada, push, alerta, permissao negada.
    <!-- glpi-legacy: was="S1.P2" -->
    <!-- glpi: code="F2.S121.P2" plan_start="2026-12-11 07:30" plan_end="2026-12-11 10:30" -->

  - [ ] **F2.S121.P3** ExitInfo + tela Diagnostico
    Criterio: modulo Kotlin le `ApplicationExitInfo` (API 30+); tela oculta exporta JSON/texto.
    <!-- glpi-legacy: was="S1.P3" -->
    <!-- glpi: code="F2.S121.P3" plan_start="2026-12-11 10:30" plan_end="2026-12-14 08:00" -->

  - [ ] **F2.S121.P4** Fabricante/modelo no token push
    Criterio: registro de `DeviceToken` (ou metadata) recebe manufacturer/brand/model/apiLevel.
    <!-- glpi-legacy: was="S1.P4" -->
    <!-- glpi: code="F2.S121.P4" plan_start="2026-12-14 08:00" plan_end="2026-12-14 10:00" -->

### F2.S122 — Protecao Xiaomi-first (L2–L5)

- [ ] **F2.S122** Protecao Xiaomi-first
  Unificar estado de protecao, abrir telas OEM com fallback e guiar o leigo na Poco em &lt; 5 min.
  Aceite: pessoa leiga conclui o guia na Poco; "Testar protecao" confirma chegada do alerta de teste;
  camuflagem respeitada (`camouflage-copy.ts`).
  <!-- glpi-legacy: was="S2" -->
    <!-- glpi: code="F2.S122" plan_start="2026-12-14 10:00" plan_end="2026-12-16 16:00" -->

  - [ ] **F2.S122.P1** Perfis OEM embutidos + generico
    Criterio: match por manufacturer/brand; perfil generico (bateria + notificacoes + FSI); JSON embutido com gancho futuro remoto.
    <!-- glpi-legacy: was="S2.P1" -->
    <!-- glpi: code="F2.S122.P1" plan_start="2026-12-14 10:00" plan_end="2026-12-14 13:30" -->

  - [~] **F2.S122.P2** Modulo nativo OemSettings
    Criterio: battery exempt; openAutostart / openBackgroundLaunch / openAppDetails com try/catch e candidatos Xiaomi; fallback detalhes do app; manifesto `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` + queries.
    Em curso: `OverlayPermission.isIgnoringBatteryOptimizations` + `openOemSettings(kind)` (AUTOSTART, BG_POPUP, LOCKSCREEN, BATTERY_EXEMPT, FSI, NOTIFICATIONS) com candidatos MIUI e fallback detalhes do app.
    <!-- glpi-legacy: was="S2.P2" -->
    <!-- glpi: code="F2.S122.P2" plan_start="2026-12-14 13:30" plan_end="2026-12-15 13:30" real_start="2026-10-19 06:35" -->

  - [ ] **F2.S122.P3** Maquina `protection-state`
    Criterio: unifica permissions / emergency / FSI / overlay / OEM; estados OK | FALTA | NAO_VERIFICAVEL; prompts so a partir de tela (nao no import do modulo); negar qualquer item **nao** bloqueia disparo do titular.
    <!-- glpi-legacy: was="S2.P3" -->
    <!-- glpi: code="F2.S122.P3" plan_start="2026-12-15 13:30" plan_end="2026-12-16 11:00" -->

  - [A] **F2.S122.P4** UI guia Xiaomi (MVP) — absorvido na Auditoria **F2.S122.P8**
    Criterio original movido. Nesta linha concorrente: **evoluir** a tela ja entregue (banner permanente,
    NAO_VERIFICAVEL/"Ja fiz", multi-OEM) **depois** de F2.S122.P3 (`protection-state`).
    <!-- glpi-legacy: was="S2.P4" -->
    <!-- glpi: code="F2.S122.P4" plan_start="2026-10-27 09:00" plan_end="2026-10-28 18:00" real_start="2026-10-14 12:39" real_end="2026-10-14 12:39" accept_ref="auditoria F2.S122.P8" -->
  - [ ] **F2.S122.P5** Evoluir UI apos protection-state (multi-OEM)
    Criterio: banner enquanto houver FALTA; "Ja fiz" para NAO_VERIFICAVEL; guia generico + perfis alem de Xiaomi; reusa a tela da Auditoria S2.P8.
    <!-- glpi-legacy: was="S2.P5" -->
    <!-- glpi: code="F2.S122.P5" plan_start="2026-12-16 11:00" plan_end="2026-12-16 16:00" -->

### F2.S123 — Blindagem FSI, Android 14–16 e heartbeat

- [ ] **F2.S123** Blindagem e rede de seguranca
  Evitar regressao silenciosa do plugin; alinhar FGS/BG location; detectar "Forcar parada" via ausencia de heartbeat.
  Aceite: alerta do painel acende tela com app fechado na Poco **e** em 1 aparelho de baixo risco OEM; Forcar parada gera aviso de inatividade no prazo.
  <!-- glpi-legacy: was="S3" -->
    <!-- glpi: code="F2.S123" plan_start="2026-12-17 07:30" plan_end="2026-12-18 12:30" -->

  - [ ] **F2.S123.P1** Plugin FSI fail-loud
    Criterio: replace sem match falha o prebuild; `.kt` sem package fixo; `FLAG_KEEP_SCREEN_ON` so durante alerta; canal emergencia com ID novo se mudar importancia.
    <!-- glpi-legacy: was="S3.P1" -->
    <!-- glpi: code="F2.S123.P1" plan_start="2026-12-17 07:30" plan_end="2026-12-17 11:30" -->

  - [ ] **F2.S123.P2** FGS / BG location / BOOT
    Criterio: tipos e permissoes conferidos; audio so com UI/bolha; BOOT_COMPLETED nao inicia mic; degradacao documentada.
    <!-- glpi-legacy: was="S3.P2" -->
    <!-- glpi: code="F2.S123.P2" plan_start="2026-12-17 11:30" plan_end="2026-12-18 09:30" -->

  - [ ] **F2.S123.P3** Heartbeat de cobertura
    Criterio: POST periodico com estado L3 + bateria; painel marca sem cobertura apos X min; push "toque para corrigir".
    <!-- glpi-legacy: was="S3.P3" -->
    <!-- glpi: code="F2.S123.P3" plan_start="2026-12-18 09:30" plan_end="2026-12-18 12:30" -->

## Backlog explicitamente fora do MVP (PEND)

- Huawei/Honor sem GMS (polling FGS ou HMS).
- Lab completo 6–8 aparelhos + meta 95% piloto 7 dias.
- Declaracoes Play Console + video demonstrativo.
- Leitura AppOps MIUI 10020/10021 (so se F2.S122.P2 estabilizar; nunca como unica fonte de verdade).

## Nota 18/11/2026 (mitigacao de arquivo)

Esta linha **nao** entra na Onda 0 de arquivo (ainda ha implementacao). A lacuna de alarme com app morto no Xiaomi permanece em **PEND-20261015-002** mesmo se o plano for hibernado depois. Ver `docs/05_progresso/geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md`.

## Proximo passo

1. **Portao minimo (Linha 7, arquivada):** `../legados/demonstracao_panico_essencial-19_10_26-09_53.md` (checklist 1–9) — prova APK-only ja aceita.
2. **Portao completo (Linha 8):** `demonstracao_panico_basico_estendida` (checklist 1–4 e 6–10) — painel/chat/camuflagem.
3. **Apos o portao escolhido:** **F2.S121.P1** (`device-info`) e fechar **F2.S122.P2** OemSettings (ja `[~]`).
