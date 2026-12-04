# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`auditoria_corretiva_botpan-01_10_26-10_32.md`](auditoria_corretiva_botpan-01_10_26-10_32.md) | **Linha 1 (vigente desde 13/10/2026, decisão A)** — F2.S1–F2.S5 `[x]` + manuais **F1.S1 `[~]`**. **F1.S1.P8 `[x]`** em 26/11 13:40 (kit ao vivo no lugar do Playwright). **F1.S1.P10** leitura humana. L11 aceita 26/11. |
| [`pwa_paliativo_pre_ios-28_10_26-11_21.md`](pwa_paliativo_pre_ios-28_10_26-11_21.md) | **Linha 9** — PWA: F2.S101–S109 + S111 `[x]`; **F2.S110** → **PEND-20261118-003**. Homolog **F4.S1** absorvida por L12 **F4.S50** |
| [`protecao_oem_alarme_background-14_10_26-11_51.md`](protecao_oem_alarme_background-14_10_26-11_51.md) | **Linha 6** — OEM F2.S121–S123; lacuna Xiaomi = **PEND-20261015-002**. Anexo: [`anexos/OEM_alarme_background-14_10_26.md`](anexos/OEM_alarme_background-14_10_26.md) |
| [`demonstracao_panico_basico_estendida-19_10_26-08_59.md`](demonstracao_panico_basico_estendida-19_10_26-08_59.md) | **Linha 8** — Demo estendida F4.S20+ `[ ]` (roteiro executa em L12 **F4.S51**) |
| [`teste_geral_homologacao-18_11_26-09_36.md`](teste_geral_homologacao-18_11_26-09_36.md) | **Linha 12 (concorrente explícita)** — Teste geral / UAT. **F1.S120 `[x]`**. Proximo: **F3.S30**. Absorve L9 **F4.S1**. Anexo: [`anexos/TG_checklist_homologacao-18_11_26.md`](anexos/TG_checklist_homologacao-18_11_26.md) |
| [`anexos/`](anexos/) | Anexos das linhas **ainda ativas** |

**Arquivados:** Linhas **2, 3, 4, 5, 7, 10** na Onda 0 (18/11/2026), **Linha 11** em 26/11/2026 (aceite F4.S40) e **Linha 13** em 03/12/2026 (APK 2.32 conferido no aparelho) → [`../legados/`](../legados/). Gate: [`../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md`](../geral/PRECONDICOES_ARQUIVO_LINHAS_2026-11-18.md). Inventario UAT: [`../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`](../geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md) → checklist TG. **PEND-20261118-004 `[x]`**.

**Hotfix 04/12/2026 (fora do checklist):** SMS de alerta com App Link `https://panico.franca.sp.gov.br/alerta/<id>`. APK/AAB 2.33 (versionCode 73). **F1.S1.P10** segue aberto.

**Nesta semana (30/11–04/12/2026):** fechou a **Linha 13** (já `[x]` em `../legados/`, APK 2.32 em 03/12). Nenhum P aberto dos planos ativos virou `[x]`. Escorregaram **F3.S30**, **F4.S50** e o início de **F4.S51** (janela do organograma L12) e **F2.S121** / **F2.S122.P1** (janela W49 do cronograma de 05/11). Cronograma vigente: [`../quadros_semanais/cronograma_planos_ativos-04_12_26.md`](../quadros_semanais/cronograma_planos_ativos-04_12_26.md).

**Sequencia (04/12/2026):**
1. **L1 F1.S1.P10** em 07/12 07:30–09:30 (leitura humana, axe/pa11y, veraPDF e privacidade). F1.S1.P8 aceito em 26/11 13:40.
2. **L12 F3.S30** smoke N1/N2 em 07/12 09:30–08/12 14:00 (L11 já aceita).
3. **L12 F4.S50–S54** na sequência; a demo L8 corre dentro de **F4.S51**, sem janela própria.
4. L6 OEM começa em **F2.S121.P1** (21/12 09:30). Xiaomi continua **PEND-20261015-002**. **F2.S122.P2** segue `[~]`, em 28/12 07:30–14:00.

**Nesta sessao (18/11/2026 09:40):** **F2.S140.P1 `[x]`**; **Linha 12** criada + **F1.S120 `[x]`**; **PEND-20261118-004 `[x]`**; F4.S1 L9 absorvida por F4.S50.

**Nesta sessao (18/11/2026 09:20):** Onda 0 executada (`git mv` L2/L3/L4/L5/L7/L10).

**Nesta sessao (18/11/2026 09:15):** mitigacao pre-arquivo (Gate FECHADO na epoca).

**Nesta sessao (18/11/2026 08:55):** criada Linha 11; F1.S110 `[x]`.

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/). Pendências: [`../pendencias/`](../pendencias/).
