# Sessão 2026-10-13 — Decisão A: Auditoria Corretiva vira a linha vigente; GLPI árvore F/S/P

## Sumário executivo

1. **Decisão de linha de produção (opção A, PO):** [`auditoria_corretiva_botpan-01_10_26-10_32.md`](../planos_ativos/auditoria_corretiva_botpan-01_10_26-10_32.md) é a **linha vigente** desde hoje. Plano OSRM + rastro (PR1–PR5 `[x]`) e paridade humana PH movidos para [`../legados/`](../legados/) com os anexos `PR1_rede_osrm.md` e `PH4_visto_runbook.md`; regra `.cursor/rules/planos-linha-producao.mdc` atualizada; arquivo do plano renomeado para o nome canônico do cabeçalho.
2. **Plano GLPI F/S/P fora do Bot_Pan:** `refatoracao_glpi_fsp-05_10_26-09_30.md` removido de `planos_ativos/`; a fonte já existia **idêntica** no pmf-dev-kit (`API-VScode-GLPI`, `docs/05_progresso/planos_ativos/`), conferida por `diff`.
3. **GLPI ferramentas:** validador de árvore F/S/P commitado — `tools/glpi/bin/glpi-tree-validate` + `tools/glpi/lib/tree_validate.py` (`--from`, `--remote --project-code`, `--strict`, `--format`).
4. **Sync Git:** local = GitHub (`origin`) = Gitness, todos em `6935d84` na `main`; working tree limpa.
5. **Docs:** índices `planos_ativos/README.md` (Auditoria registrada como linha 1; estado real de PF5/PF7) e `legados/README.md` atualizados; `geral/README.md` com **conflito de merge commitado** (`<<<<<<< HEAD` / `>>>>>>> api-vscode-glpi/main`) resolvido e linha vigente corrigida; link da evidência PH1–PH6 apontado para `legados/`.

## Commits da sessão

| Hash | Mensagem |
|------|----------|
| `6935d84` | ✨ feat(infra): validador de arvore F/S/P GLPI_13-10-26_06-41 |

## Decisões

- Linha vigente: **Auditoria Corretiva Bot_Pan (S0–S5)**, conforme justificativa do próprio plano (S0 bloqueia o ciclo de teste; S1 tem risco à vida e exposição de dado sensível).
- PH2 (billing GCP) e PH6 (console + canário) permanecem `[~]` como **registro** no legado — não reabrir lá; se voltarem à pauta, entram como pendência ou item do plano vigente.
- pmf-dev-kit é a única fonte do plano de refatoração GLPI F/S/P (nada a mover: já estava lá, idêntico).

## Próximo passo

- **S0.P3** Busca por similaridade (SUG-034): extensões `pg_trgm` + `unaccent`, índice GIN, ranking por similaridade. Depois **S0.P4** (quota de busca × limite de vínculos) e **S0.P5** (busca SIGS por checkbox).

## Escopo

Foco: governança de planos (linha de produção), índices de progresso e ferramentas GLPI. Nenhum código de backend/web/mobile alterado.
