# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](roteamento_osrm_rastro_botpan-16_09_26-10_40.md) | **Linha 1 (vigente)** — PR1–PR5 `[x]` (OSRM + rastro, espelho SAMU) |
| [`tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](tarefas_humanas_osrm_botpan-16_09_26-10_40.md) | Paridade humana da linha 1 — PH1/PH3–PH5 `[x]` · **PH2 `[~]`** (billing GCP) · **PH6 `[~]`** (APK + console) |
| [`anexos/`](anexos/) | `PR1_rede_osrm.md` · `PH4_visto_runbook.md` |

**Nesta sessao (17/09/2026):** skills generalizados no padrao `.cursor/skills/` (+ agentes `.cursor/agents/`); layout `planos_ativos/` + `legados/`. PH2/PH6 seguem `[~]`. Hotfix sem S/P: biblioteca `ui-glyphs` (web) + `deploy-backend` so no SSH.

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
