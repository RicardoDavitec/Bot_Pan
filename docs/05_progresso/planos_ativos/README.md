# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`auditoria_corretiva_botpan-01_10_26-10_32.md`](auditoria_corretiva_botpan-01_10_26-10_32.md) | **Linha 1 (vigente desde 13/10/2026, decisão A)** — F2.S1–F2.S5 `[x]` + manuais **F1.S1 `[~]`**. **F1.S1.P8 `[x]`** em 26/11 13:40 (kit ao vivo no lugar do Playwright). **F1.S1.P10** leitura humana. L11 aceita 26/11. |
| [`refinamentos_apk_alerta_pessoas-03_12_26-12_15.md`](refinamentos_apk_alerta_pessoas-03_12_26-12_15.md) | **Linha 13 (concorrente explícita, 03/12/2026)** — Refinamentos do APK: marca de manutenção, janela Alerta e junção Pessoas/Apoio. Anexo: [`anexos/F2_S1_refinamentos_apk-03_12_26.md`](anexos/F2_S1_refinamentos_apk-03_12_26.md). |
| [`pwa_paliativo_pre_ios-28_10_26-11_21.md`](pwa_paliativo_pre_ios-28_10_26-11_21.md) | **Linha 9** — PWA: F2.S101–S109 + S111 `[x]`; **F2.S110** → **PEND-20261118-003**. Homolog **F4.S1** absorvida por L12 **F4.S50** |
| [`protecao_oem_alarme_background-14_10_26-11_51.md`](protecao_oem_alarme_background-14_10_26-11_51.md) | **Linha 6** — OEM F2.S121–S123; lacuna Xiaomi = **PEND-20261015-002**. Anexo: [`anexos/OEM_alarme_background-14_10_26.md`](anexos/OEM_alarme_background-14_10_26.md) |
| [`demonstracao_panico_basico_estendida-19_10_26-08_59.md`](demonstracao_panico_basico_estendida-19_10_26-08_59.md) | **Linha 8** — Demo estendida F4.S20+ `[ ]` (roteiro executa em L12 **F4.S51**) |
| [`teste_geral_homologacao-18_11_26-09_36.md`](teste_geral_homologacao-18_11_26-09_36.md) | **Linha 12 (concorrente explícita)** — Teste geral / UAT. **F1.S120 `[x]`**. Proximo: **F3.S30**. Absorve L9 **F4.S1**. Anexo: [`anexos/TG_checklist_homologacao-18_11_26.md`](anexos/TG_checklist_homologacao-18_11_26.md) |
| [`anexos/`](anexos/) | Anexos das linhas **ainda ativas** |

**Arquivados:** Linhas **2, 3, 4, 5, 7, 10** na Onda 0 (18/11/2026) e **Linha 11** em 26/11/2026 (aceite F4.S40) → [`../legados/`](../legados/). Gate: [`../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md`](../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md). Inventario UAT: [`../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`](../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md) → checklist TG. **PEND-20261118-004 `[x]`**.

**Sequencia (26/11/2026):**
1. **L1 F1.S1.P10** leitura humana, axe/pa11y, veraPDF e privacidade. F1.S1.P8 aceito em 26/11 13:40.
2. **L12 F3.S30** smoke N1/N2 (L11 ja aceita).
3. **L12 F4.S50** PWA quando os aparelhos estiverem prontos; depois F4.S51–S54.
4. L6 OEM / Xiaomi permanece **PEND-20261015-002**.

**Nesta sessao (18/11/2026 09:40):** **F2.S140.P1 `[x]`**; **Linha 12** criada + **F1.S120 `[x]`**; **PEND-20261118-004 `[x]`**; F4.S1 L9 absorvida por F4.S50.

**Nesta sessao (18/11/2026 09:20):** Onda 0 executada (`git mv` L2/L3/L4/L5/L7/L10).

**Nesta sessao (18/11/2026 09:15):** mitigacao pre-arquivo (Gate FECHADO na epoca).

**Nesta sessao (18/11/2026 08:55):** criada Linha 11; F1.S110 `[x]`.

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/). Pendências: [`../pendencias/`](../pendencias/).
