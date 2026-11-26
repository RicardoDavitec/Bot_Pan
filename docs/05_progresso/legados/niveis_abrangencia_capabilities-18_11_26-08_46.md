# Plano: Niveis de abrangencia (matriz de capabilities)

> Criado: 18/11/2026 08:46 · Modulos: `backend` + `web` + `mobile` · Arquivo: `niveis_abrangencia_capabilities-18_11_26-08_46.md`
> **Linha 11 — concorrente explicita** (decisao PO 18/11/2026; design aprovado na sessao de brainstorming).
> Nao substitui a linha vigente (Auditoria). Spec: [`../../02_arquitetura/arq_003_niveis_abrangencia_capabilities.md`](../../02_arquitetura/arq_003_niveis_abrangencia_capabilities.md) · ADR: [`../../02_arquitetura/adr/adr_003_niveis_abrangencia_capabilities.md`](../../02_arquitetura/adr/adr_003_niveis_abrangencia_capabilities.md)
> Matriz: [`anexos/NA_matriz_capabilities-18_11_26.md`](./anexos/NA_matriz_capabilities-18_11_26.md)
> RN imediata: [`../../01_requisitos/rn_003_chat_titular_camuflagem.md`](../../01_requisitos/rn_003_chat_titular_camuflagem.md) (RN-045 / RN-BP-30)

## Objetivo

Entregar politica de produto `coverageLevel` 1–4 com matriz de capabilities (fail-closed), painel so ADMIN_MASTER, APK/PWA unicos (sem flavors), downgrade com graca, e enforcement da RN de chat do titular em camuflagem (default off + ciencia).

## Relacao com outras linhas

| Linha | Papel |
|-------|--------|
| 1 Auditoria | Continua vigente; este plano nao absorve F1.S1.P6 |
| 7 Essencial / 8 Estendida | N1/N2 alinham ao espirito das demos; nao reabre checklists |
| 9 PWA | Consome as mesmas capabilities |
| 11 (esta) | Niveis + RN-045 |

## Fora de escopo

- SaaS com `tenantId` (evolucao futura)
- Overrides por usuario/estacao (hibrido C)
- Product flavors / APK por nivel (**proibido**)

## Organograma

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F1.S110 | Contrato: RN, ADR, ARQ, matriz | [x] | 2026-11-18 08:46 | 2026-11-18 12:00 |
| F1.S110.P1 | Cadastrar RN chat/camuflagem (rn_003 + dominio + RN-BP-30) | [x] | 2026-11-18 08:46 | 2026-11-18 09:30 |
| F1.S110.P2 | ADR-003 + ARQ-003 (spec do design) | [x] | 2026-11-18 09:30 | 2026-11-18 10:30 |
| F1.S110.P3 | Anexo matriz NA + indice planos_ativos | [x] | 2026-11-18 10:30 | 2026-11-18 12:00 |
| F2.S140 | Backend: coverageLevel + capabilities + guards | [x] | 2026-11-19 09:00 | 2026-11-21 18:00 |
| F2.S140.P1 | AppSettings + matriz + GET capabilities | [x] | 2026-11-19 09:00 | 2026-11-19 12:00 |
| F2.S140.P2 | PUT nivel so ADMIN_MASTER + audit + aviso N1 | [x] | 2026-11-19 13:00 | 2026-11-19 16:00 |
| F2.S140.P3 | Guards chat/health/samu/signup + graca downgrade | [x] | 2026-11-20 09:00 | 2026-11-20 18:00 |
| F2.S140.P4 | RN-045: seed/join/write titular em CAMOUFLAGE + opt-in auditado | [x] | 2026-11-21 09:00 | 2026-11-21 18:00 |
| F2.S141 | Painel Safe Vida conforme capabilities | [x] | 2026-11-24 09:00 | 2026-11-25 18:00 |
| F2.S141.P1 | Seletor de nivel + confirmacao N1 | [x] | 2026-11-24 09:00 | 2026-11-24 12:00 |
| F2.S141.P2 | Menus/rotas portal.minimal / active / full / samu | [x] | 2026-11-24 13:00 | 2026-11-25 12:00 |
| F2.S141.P3 | Copy avisos (PT-BR acentuado) | [x] | 2026-11-25 13:00 | 2026-11-25 18:00 |
| F2.S142 | APK + PWA consomem capabilities | [x] | 2026-11-26 09:00 | 2026-11-28 18:00 |
| F2.S142.P1 | Fetch/cache capabilities no boot/login | [x] | 2026-11-26 09:00 | 2026-11-26 14:00 |
| F2.S142.P2 | Home/cadastro/chat/saude conforme matriz | [x] | 2026-11-26 14:00 | 2026-11-27 18:00 |
| F2.S142.P3 | Camuflagem: chat titular off + fluxo ciencia opt-in | [x] | 2026-11-28 09:00 | 2026-11-28 18:00 |
| F3.S20 | Testes internos por nivel + RN-045 | [x] | 2026-12-01 09:00 | 2026-12-02 18:00 |
| F3.S20.P1 | Specs backend matriz/guards/camuflagem-chat | [x] | 2026-12-01 09:00 | 2026-12-01 18:00 |
| F3.S20.P2 | Roteiro manual N1–N4 + downgrade com graca | [x] | 2026-12-02 09:00 | 2026-12-02 18:00 |
| F4.S40 | Homologacao PO por nivel | [x] | 2026-12-03 09:00 | 2026-12-04 18:00 |
| F4.S40.P1 | Checklist anexo NA (6 itens) Passou | [x] | 2026-12-03 09:00 | 2026-12-04 12:00 |
| F4.S40.P2 | Aceite PO da linha 11 | [x] | 2026-12-04 13:00 | 2026-12-04 18:00 |

## Fases e tarefas

### F1.S110 — Contrato

- [x] **F1.S110** Contrato RN/ADR/ARQ/matriz
  - inicio: 2026-11-18 08:46
  - fim: 2026-11-18 12:00
  - inicio_real: 2026-11-18 08:46
  - fim_real: 2026-11-18 08:55
  - [x] **F1.S110.P1** RN chat/camuflagem
    - inicio: 2026-11-18 08:46
    - fim: 2026-11-18 09:30
    - inicio_real: 2026-11-18 08:46
    - fim_real: 2026-11-18 08:50
  - [x] **F1.S110.P2** ADR-003 + ARQ-003
    - inicio: 2026-11-18 09:30
    - fim: 2026-11-18 10:30
    - inicio_real: 2026-11-18 08:50
    - fim_real: 2026-11-18 08:53
  - [x] **F1.S110.P3** Anexo matriz + README planos
    - inicio: 2026-11-18 10:30
    - fim: 2026-11-18 12:00
    - inicio_real: 2026-11-18 08:53
    - fim_real: 2026-11-18 08:55

### F2.S140 — Backend

- [x] **F2.S140** coverageLevel + capabilities + guards + RN-045
  - inicio: 2026-11-19 09:00
  - fim: 2026-11-21 18:00
  - inicio_real: 2026-11-18 09:32
  - fim_real: 2026-11-18 11:09
  - [x] **F2.S140.P1** Settings + GET capabilities
    - inicio: 2026-11-19 09:00
    - fim: 2026-11-19 12:00
    - inicio_real: 2026-11-18 09:32
    - fim_real: 2026-11-18 09:40
    - criterio: `coverageLevel` em AppSettings (default 4); matriz NA; `GET /coverage/capabilities` JWT → `{ version, level, capabilities, warnings }`
  - [x] **F2.S140.P2** Troca de nivel auditada
    - inicio: 2026-11-19 13:00
    - fim: 2026-11-19 16:00
    - inicio_real: 2026-11-18 10:02
    - fim_real: 2026-11-18 10:05
    - criterio: `PUT /coverage/level` so ADMIN_MASTER; N1 exige `acknowledgeN1Risk`; audit `coverage_level_changed`
  - [x] **F2.S140.P3** Guards + graca
    - inicio: 2026-11-20 09:00
    - fim: 2026-11-20 18:00
    - inicio_real: 2026-11-18 11:04
    - fim_real: 2026-11-18 11:08
    - criterio: CoverageGuardService; HEALTH/camuflagem/signup/SOS/chat CRU; seed/list salas com graca OPEN
  - [x] **F2.S140.P4** Enforcement RN-045
    - inicio: 2026-11-21 09:00
    - fim: 2026-11-21 18:00
    - inicio_real: 2026-11-18 11:08
    - fim_real: 2026-11-18 11:09
    - criterio: seed/post bloqueiam titular CAMOUFLAGE; `POST .../camouflage-chat-opt-in` + audit RN-045-v1

### F2.S141 — Painel

- [x] **F2.S141** Painel conforme capabilities
  - inicio: 2026-11-24 09:00
  - fim: 2026-11-25 18:00
  - inicio_real: 2026-11-18 11:10
  - fim_real: 2026-11-18 11:15
  - [x] **F2.S141.P1** Seletor + N1
    - inicio: 2026-11-24 09:00
    - fim: 2026-11-24 12:00
    - inicio_real: 2026-11-18 11:10
    - fim_real: 2026-11-18 11:12
    - criterio: card em Configuracoes; PUT /coverage/level; confirm N1 acentuado
  - [x] **F2.S141.P2** Menus/rotas
    - inicio: 2026-11-24 13:00
    - fim: 2026-11-25 12:00
    - inicio_real: 2026-11-18 11:12
    - fim_real: 2026-11-18 11:14
    - criterio: sidebar/mobile escondem itens por portal.*/health/samu
  - [x] **F2.S141.P3** Copy PT-BR
    - inicio: 2026-11-25 13:00
    - fim: 2026-11-25 18:00
    - inicio_real: 2026-11-18 11:14
    - fim_real: 2026-11-18 11:14
    - criterio: avisos N1 e rotulos do seletor com acentuacao

### F2.S142 — Clients

- [x] **F2.S142** APK + PWA
  - inicio: 2026-11-26 09:00
  - fim: 2026-11-28 18:00
  - inicio_real: 2026-11-18 11:15
  - fim_real: 2026-11-18 11:25
  - [x] **F2.S142.P1** Fetch capabilities
    - inicio: 2026-11-26 09:00
    - fim: 2026-11-26 14:00
    - inicio_real: 2026-11-18 11:15
    - fim_real: 2026-11-18 11:18
    - criterio: login/tabs/PWA fetch+cache GET /coverage/capabilities
  - [x] **F2.S142.P2** UI por matriz
    - inicio: 2026-11-26 14:00
    - fim: 2026-11-27 18:00
    - inicio_real: 2026-11-18 11:18
    - fim_real: 2026-11-18 11:20
    - criterio: abas SAMU/chat/home conforme capabilities
  - [x] **F2.S142.P3** Opt-in chat camuflagem
    - inicio: 2026-11-28 09:00
    - fim: 2026-11-28 18:00
    - inicio_real: 2026-11-18 11:20
    - fim_real: 2026-11-18 11:25
    - criterio: sala APK com ciencia RN-045; 403 titular → botao opt-in

### F3.S20 — Testes internos

- [x] **F3.S20** Testes
  - inicio: 2026-12-01 09:00
  - fim: 2026-12-02 18:00
  - inicio_real: 2026-11-23 08:50
  - fim_real: 2026-11-24 07:54
  - [x] **F3.S20.P1** Specs
    - inicio: 2026-12-01 09:00
    - fim: 2026-12-01 18:00
    - inicio_real: 2026-11-23 08:50
    - fim_real: 2026-11-23 08:52
    - criterio: suite matriz + guard + service + camouflage-chat/notice verde (18 testes)
  - [x] **F3.S20.P2** Roteiro manual
    - inicio: 2026-12-02 09:00
    - fim: 2026-12-02 18:00
    - inicio_real: 2026-11-23 12:05
    - fim_real: 2026-11-24 07:54
    - criterio: executar anexo NA_roteiro_reteste_N1_N4_apk_pwa-23_11_26 (APK+PWA+painel); achados → PEND
    - anexo: [`anexos/NA_roteiro_reteste_N1_N4_apk_pwa-23_11_26.md`](./anexos/NA_roteiro_reteste_N1_N4_apk_pwa-23_11_26.md)
    - nota: reteste 24/11 coerente (N1.6, N2.3, N2.6, N3.geral, G.1–G.5); PEND-001/002 revalidados

### F4.S40 — Homologacao

- [x] **F4.S40** Homolog PO
  - inicio: 2026-12-03 09:00
  - fim: 2026-12-04 18:00
  - inicio_real: 2026-11-24 07:54
  - fim_real: 2026-11-26 09:36
  - [x] **F4.S40.P1** Checklist NA
    - inicio: 2026-12-03 09:00
    - fim: 2026-12-04 12:00
    - inicio_real: 2026-11-24 07:54
    - fim_real: 2026-11-26 09:36
    - criterio: seis blocos do roteiro NA Passou (N1, N2, N3, N4, graca, PEND-001/002 revalidados em 24/11)
  - [x] **F4.S40.P2** Aceite linha 11
    - inicio: 2026-12-04 13:00
    - fim: 2026-12-04 18:00
    - inicio_real: 2026-11-26 09:36
    - fim_real: 2026-11-26 09:36
    - criterio: aceite do PO em 26/11/2026 09:36, sobre o roteiro de 24/11

## Proximo passo

Linha 11 encerrada em 26/11/2026 09:36. Fora desta linha: L12 **F3.S30** e Auditoria **F1.S1.P8** (capturas).
