# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`auditoria_corretiva_botpan-01_10_26-10_32.md`](auditoria_corretiva_botpan-01_10_26-10_32.md) | **Linha 1 (vigente desde 13/10/2026, decisão A)** — F2.S1–F2.S5 `[x]` + manuais **F1.S1 `[~]`**. Entrega 26/11: P6, P7, P8, P17, P18, P1–P5, P9, P11–P14 e P16 `[x]`. Aberto: **F1.S1.P10** em 30/11 07:30–09:30. |
| [`pwa_paliativo_pre_ios-28_10_26-11_21.md`](pwa_paliativo_pre_ios-28_10_26-11_21.md) | **Linha 9** — PWA: F2.S101–S109 + S111 `[x]`; **F2.S110** → **PEND-20261118-003**. Homolog **F4.S1** absorvida por L12 **F4.S50** |
| [`protecao_oem_alarme_background-14_10_26-11_51.md`](protecao_oem_alarme_background-14_10_26-11_51.md) | **Linha 6** — OEM F2.S121–S123; lacuna Xiaomi = **PEND-20261015-002**. Anexo: [`anexos/OEM_alarme_background-14_10_26.md`](anexos/OEM_alarme_background-14_10_26.md) |
| [`demonstracao_panico_basico_estendida-19_10_26-08_59.md`](demonstracao_panico_basico_estendida-19_10_26-08_59.md) | **Linha 8** — Demo estendida F4.S20+ `[ ]` (roteiro executa em L12 **F4.S51**) |
| [`teste_geral_homologacao-18_11_26-09_36.md`](teste_geral_homologacao-18_11_26-09_36.md) | **Linha 12 (concorrente explícita)** — Teste geral / UAT. **F1.S120 `[x]`**. Proximo: **F3.S30** em 30/11 09:30–01/12 14:00. Absorve L9 **F4.S1**. Anexo: [`anexos/TG_checklist_homologacao-18_11_26.md`](anexos/TG_checklist_homologacao-18_11_26.md) |
| [`anexos/`](anexos/) | Anexos das linhas **ainda ativas** |

**Arquivados:** Linhas **2, 3, 4, 5, 7, 10** na Onda 0 (18/11/2026) e **Linha 11** em 26/11/2026 (aceite F4.S40) → [`../legados/`](../legados/). Gate: [`../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md`](../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md). Inventario UAT: [`../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`](../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md) → checklist TG. **PEND-20261118-004 `[x]`**.

**Sequencia (27/11/2026, semana 30/11–04/12):**
1. **L1 F1.S1.P10** leitura humana, axe/pa11y, veraPDF e privacidade — 30/11 07:30–09:30. P6–P9, P11–P14, P16–P18 e P1–P5 e P8 ja `[x]` em 26/11.
2. **L12 F3.S30** smoke N1/N2 — 30/11 09:30–01/12 14:00 (L11 ja aceita).
3. **L12 F4.S50** PWA 02/12 07:30–03/12 08:00; **F4.S51** (roteiro L8) 03/12 08:00–04/12 10:00; **F4.S52.P1** comeca 04/12 10:00.
4. L6 OEM depois de **F4.S54** (10/12 10:30). Lacuna Xiaomi segue **PEND-20261015-002**. L8 nao tem segunda janela.

Cronograma vigente: [`../quadros_semanais/cronograma_planos_ativos-27_11_26.md`](../quadros_semanais/cronograma_planos_ativos-27_11_26.md).

**Nesta sessao (27/11/2026 12:00):** Grok Bot reestimou a semana 30/11–04/12. Nada novo marcado `[x]` alem do que a entrega de 26/11 ja fechou. **F1.S1.P10** escorregou do cronograma de 05/11 (fim previsto 27/11 08:30).

**Nesta sessao (18/11/2026 09:40):** **F2.S140.P1 `[x]`**; **Linha 12** criada + **F1.S120 `[x]`**; **PEND-20261118-004 `[x]`**; F4.S1 L9 absorvida por F4.S50.

**Nesta sessao (18/11/2026 09:20):** Onda 0 executada (`git mv` L2/L3/L4/L5/L7/L10).

**Nesta sessao (18/11/2026 09:15):** mitigacao pre-arquivo (Gate FECHADO na epoca).

**Nesta sessao (18/11/2026 08:55):** criada Linha 11; F1.S110 `[x]`.

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/). Pendências: [`../pendencias/`](../pendencias/).
