# Plano: Migração padrão de documentação 12 — Bot_Pan

> Criado: 2026-11-10 14:23 · Linha **10 concorrente explícita** (migração documental; não substitui Auditoria / PWA / OEM)
> **ENCERRADA 18/11/2026 (PO):** F1.S90–F1.S91 `[x]`. Arquivo → `legados/`.
> Fontes: docs legados em `00`–`04`, `RESUMO_EXECUTIVO.md`, `MAPA_DO_PROJETO.md`, RN existentes
> Não inventar RN nem `real_*` sem evidência

## Objetivo

Reescrever a documentação de apoio do Bot_Pan no padrão 12 (`vis_`/`req_`/`rn_`/`arq_`/`adr_`/`lgp_`), preservando os legados como fonte até revisão, com commits por etapa F1.S90.P*.

## Organograma (resumo)

| Code | Título | Status | Plan ini | Plan fim | Real ini | Real fim |
|------|--------|--------|----------|----------|----------|----------|
| F1.S90 | Migração padrão documentação 12 | [x] | 2026-11-10 14:00 | 2026-11-12 18:00 | 2026-11-10 14:23 | 2026-11-10 14:40 |
| F1.S90.P0 | Inventário fonte → alvo | [x] | 2026-11-10 14:23 | 2026-11-10 14:40 | 2026-11-10 14:23 | 2026-11-10 14:28 |
| F1.S90.P1 | Visão, requisitos, RN-chave, glossário | [x] | 2026-11-10 14:40 | 2026-11-10 16:00 | 2026-11-10 14:25 | 2026-11-10 14:30 |
| F1.S90.P2 | Arquitetura arc42 + ADRs | [x] | 2026-11-10 16:00 | 2026-11-10 17:30 | 2026-11-10 14:30 | 2026-11-10 14:35 |
| F1.S90.P3 | LGPD, índice README, lint critical | [x] | 2026-11-10 17:30 | 2026-11-10 18:30 | 2026-11-10 14:35 | 2026-11-10 14:40 |

## Fases e tarefas

### F1.S90 — Migração padrão documentação 12

- [x] **F1.S90** Migração padrão documentação 12
  <!-- glpi: plan_start="2026-11-10 14:00" plan_end="2026-11-12 18:00" real_start="2026-11-10 14:23" real_end="2026-11-10 14:40" -->
  Aceite: docs novos com front matter; `lint_docs.py` sem erros bloqueantes nos novos; inventário no anexo.
  Detalhe: [`anexos/F1_S90_inventario_migracao_docs-10_11_26.md`](./anexos/F1_S90_inventario_migracao_docs-10_11_26.md)
  - inicio: 2026-11-10 14:00
  - fim: 2026-11-12 18:00
  - inicio_real: 2026-11-10 14:23
  - fim_real: 2026-11-10 14:40

  - [x] **F1.S90.P0** Inventário fonte → alvo
    <!-- glpi: plan_start="2026-11-10 14:23" plan_end="2026-11-10 14:40" real_start="2026-11-10 14:23" real_end="2026-11-10 14:28" -->
  - [x] **F1.S90.P1** Visão, requisitos, RN-chave, glossário
    <!-- glpi: plan_start="2026-11-10 14:40" plan_end="2026-11-10 16:00" real_start="2026-11-10 14:25" real_end="2026-11-10 14:30" -->
  - [x] **F1.S90.P2** Arquitetura arc42 + ADRs
    <!-- glpi: plan_start="2026-11-10 16:00" plan_end="2026-11-10 17:30" real_start="2026-11-10 14:30" real_end="2026-11-10 14:35" -->
  - [x] **F1.S90.P3** LGPD, índice README, lint critical
    <!-- glpi: plan_start="2026-11-10 17:30" plan_end="2026-11-10 18:30" real_start="2026-11-10 14:35" real_end="2026-11-10 14:40" -->

## Concluído nesta sessão

- F1.S90.P0 inventário fonte→alvo no anexo.
- F1.S90.P1 vis_001, req_001/002, rn_001/002, glo_001.
- F1.S90.P2 arq_001, adr_001, adr_002.
- F1.S90.P3 lgp_001, README padrão 12, rename+FM do PROTEGE.
- F1.S91 ER/dicionário/enums a partir do Prisma (35 models, 15 enums).



## F1.S91 — Schema Prisma → ER / dicionário / enums

Linha documental complementar (mesma Linha 10). Skill `doc-dados-schema`.

| Code | Título | Status | Plan ini | Plan fim | Real ini | Real fim |
|------|--------|--------|----------|----------|----------|----------|
| F1.S91 | Docs de dados a partir do Prisma | [x] | 2026-11-10 14:40 | 2026-11-10 16:30 | 2026-11-10 14:43 | 2026-11-10 15:00 |
| F1.S91.P1 | prisma-markdown + generator + ER_GERADO | [x] | 2026-11-10 14:43 | 2026-11-10 14:50 | 2026-11-10 14:43 | 2026-11-10 14:50 |
| F1.S91.P2 | ER modular + dic_* + enums + linhagem | [x] | 2026-11-10 14:50 | 2026-11-10 15:20 | 2026-11-10 14:50 | 2026-11-10 15:00 |
| F1.S91.P3 | Cobertura, sugestões ///, lint, push | [x] | 2026-11-10 15:00 | 2026-11-10 15:30 | 2026-11-10 15:00 | 2026-11-10 15:05 |

- [x] **F1.S91** Docs de dados a partir do Prisma
  <!-- glpi: plan_start="2026-11-10 14:40" plan_end="2026-11-10 16:30" real_start="2026-11-10 14:43" real_end="2026-11-10 15:00" -->

## Fora de escopo

- Reescrever todos os planos F2/F4 ativos
- Aplicar GLPI remoto (só após P3 e revisão humana)
- Inventar RN além das tabelas já documentadas
