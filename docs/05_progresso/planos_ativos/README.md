# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](roteamento_osrm_rastro_botpan-16_09_26-10_40.md) | **Linha 1 (vigente)** — PR1–PR5 `[x]` (OSRM + rastro, espelho SAMU) |
| [`tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](tarefas_humanas_osrm_botpan-16_09_26-10_40.md) | Paridade humana da linha 1 — PH1/PH3–PH5 `[x]` · **PH2 `[~]`** (billing GCP) · **PH6 `[~]`** (APK USB ok; falta console + canario) |
| [`refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`](refinamento_cadastro_sigs_perfis-18_09_26-09_53.md) | **Linha 2 (concorrente explícita)** — **RF2 `[x]`** (RN-BP) · **RF1** flags CRU · **RF3** perfis · **RF4** SIGS · **RF5** APK |
| [`anexos/`](anexos/) | `PR1_rede_osrm.md` · `PH4_visto_runbook.md` · `RF1` · `RF3`–`RF5` |

**Nesta sessao (18/09/2026):** RF1–RF4 `[x]` (busca SIGS opção B). RF5.P1 `[x]` APK code vc51; falta build USB.

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
