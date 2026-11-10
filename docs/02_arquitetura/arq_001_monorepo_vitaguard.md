---
id: ARQ-001
tipo: arquitetura
titulo: "Monorepo VitaGuard Bot_Pan"
codigo: F1.S90.P2
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# Monorepo VitaGuard Bot_Pan

## 1. Introdução e metas

Monorepo com três aplicações (mobile, web, backend) para alerta de pânico/saúde, painel operacional e integração fail-closed com o SAMU. Documento de arquitetura detalhado e conferido no código: `docs/02_arquitetura/ARQUITETURA.md` (15/10/2026).

## 2. Restrições

- Stacks Bot_Pan e SAMU independentes (Postgres distintos)
- Sem Google Roads em loop (custo); OSRM self-host na gravação
- SIGS só via API SAMU
- Homologação referida no host `172.21.31.167` (resumo executivo)

## 3. Contexto e escopo

Ver `docs/00_visao_geral/vis_001_vitaguard_bot_pan.md`.

## 4. Estratégia da solução

APK/PWA → NestJS/Prisma/Postgres → notificação (push/SMS) e SSE ao painel; escalonamento por SLA; M2M com SAMU sob flags.

## 5. Visão de blocos

```mermaid
flowchart LR
  APK["APK / PWA"] --> API["NestJS + Prisma"]
  WEB["Painel Vite/React"] --> API
  API --> PG[(Postgres 15)]
  API --> SAMU["SAMU M2M"]
  API --> OSRM["OSRM"]
  API --> N["Push Expo/FCM + SMS"]
```

Detalhe e lacunas: `ARQUITETURA.md`.

## 6. Visão de execução

Disparo → persistência do evento → notificação de contatos → rastro GPS → painel SSE; opcional SOS/chat SAMU se capabilities ok.

## 7. Visão de implantação

Docker/compose, scripts `deploy-*`, nginx frontend; isolamento de portas vs SAMU Operacional (Postgres 5532, API 3690, web 3691 — resumo).

## 8. Conceitos transversais

Auditoria, request ID, Swagger/health, políticas públicas no login, LGPD (RIPD minuta).

## 9. Decisões

- [ADR-001](adr/adr_001_monorepo_tres_apps.md)
- [ADR-002](adr/adr_002_osrm_sem_roads_em_loop.md)

## 10. Requisitos de qualidade

Disponibilidade do alerta, fail-closed com SAMU, rastreabilidade, controle de custo de mapas.

## 11. Riscos e dívida técnica

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Religar Roads por engano | Baixa | Alto | RN-002; flag off |
| Mural SAMU incompleto | Alta | Médio | PEND-20260923-002 |
| OEM/background Android | Alta | Alto | Plano OEM Linha 6 |

## 12. Glossário

`docs/01_requisitos/glo_001_bot_pan.md`.
