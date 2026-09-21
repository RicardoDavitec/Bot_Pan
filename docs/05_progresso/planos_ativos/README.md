# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](roteamento_osrm_rastro_botpan-16_09_26-10_40.md) | **Linha 1 (vigente)** — PR1–PR5 `[x]` (OSRM + rastro, espelho SAMU) |
| [`tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](tarefas_humanas_osrm_botpan-16_09_26-10_40.md) | Paridade humana da linha 1 — PH1/PH3–PH5 `[x]` · **PH2 `[~]`** (billing GCP) · **PH6 `[~]`** (APK USB ok; falta console + canario) |
| [`refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`](refinamento_cadastro_sigs_perfis-18_09_26-09_53.md) | **Linha 2 (concorrente explícita)** — **RF1–RF5 `[x]`** (opção B SIGS; APK vc51) |
| [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](contingencia_operadores_cuidador_chat-21_09_26-11_57.md) | **Linha 3 (concorrente explícita)** — **CO0–CO5 `[ ]`** operadores web · cuidador ↔ titular saúde · chat RN-INT-05 (espelho SAMU) |
| [`anexos/`](anexos/) | `PR1_rede_osrm.md` · `PH4_visto_runbook.md` · `RF1` · `RF3`–`RF5` · `CO1`–`CO4` |

**Nesta sessao (21/09/2026):** Plano de contingência CO. RF encerrado 18/09 — [`SESSAO_2026-09-18_rf_sigs_apk.md`](../geral/SESSAO_2026-09-18_rf_sigs_apk.md).

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
