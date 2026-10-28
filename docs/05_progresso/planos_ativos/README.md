# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`auditoria_corretiva_botpan-01_10_26-10_32.md`](auditoria_corretiva_botpan-01_10_26-10_32.md) | **Linha 1 (vigente desde 13/10/2026, decisão A)** — Auditoria corretiva S0–S5: **S0 `[~]`** (P5 aceite em PEND-20261013-001) · **S1 código `[x]`** (fecha com deploy+APK) · **S2** inclui **S2.P8** (hotfix mic + Guia Xiaomi, decisão 14/10). Próximo na vida do contato: **S2.P8** (ou S2.P1 se priorizar cadeia lógica) |
| [`refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`](refinamento_cadastro_sigs_perfis-18_09_26-09_53.md) | **Linha 2 (concorrente explícita)** — **RF1–RF5 `[x]`** (opção B SIGS; APK vc51) |
| [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](contingencia_operadores_cuidador_chat-21_09_26-11_57.md) | **Linha 3 (concorrente explícita)** — **CO0–CO2 `[x]`** · **CO3 `[~]`** (CO3.P5 chat APK = PEND-20260922-002) |
| [`sala_mensagens_evento_socorro-22_09_26-15_06.md`](sala_mensagens_evento_socorro-22_09_26-15_06.md) | **Linha 4 (concorrente explícita)** — **SL0–SL3 `[x]`** · **SL4 `[~]`** · pendências 009–012 no código 24/09 · mural SAMU em **PEND-20260923-002** |
| [`correcao_perfis_contato_cuidador-29_09_26-16_47.md`](correcao_perfis_contato_cuidador-29_09_26-16_47.md) | **Linha 5 (concorrente explícita)** — **PF0–PF4, PF6 `[x]`** · **PF5 `[ ]`** (distribuição controlada do APK) · **PF7 `[~]`** (PF7.P2 `[x]`; faltam UAT PF7.P1 e arquivamento PF7.P3). Revisa CO1.P1 (opção A → B) |
| [`protecao_oem_alarme_background-14_10_26-11_51.md`](protecao_oem_alarme_background-14_10_26-11_51.md) | **Linha 6 (concorrente explícita desde 14/10/2026)** — OEM/alarme background. Prioridade forte condicionada aos portões das **Linhas 7/8**. Fonte: [`../pendencias/Diagnostico_OEM_alarme_background_2026-10-14.md`](../pendencias/Diagnostico_OEM_alarme_background_2026-10-14.md) · anexo [`anexos/OEM_alarme_background-14_10_26.md`](anexos/OEM_alarme_background-14_10_26.md) |
| [`demonstracao_panico_essencial-19_10_26-09_53.md`](demonstracao_panico_essencial-19_10_26-09_53.md) | **Linha 7 (concorrente desde 19/10/2026 09:53)** — **Demonstração pânico essencial**: **S0 e S1 `[x]`** em 26/10/2026 11:56 (teste integral, 9 passos). **S2 `[ ]`** (escolher Linha 8 ou OEM). Anexo: [`anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md`](anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md) |
| [`demonstracao_panico_basico_estendida-19_10_26-08_59.md`](demonstracao_panico_basico_estendida-19_10_26-08_59.md) | **Linha 8 (concorrente; ex-Linha 7 “básico”, renomeada 19/10 09:53)** — Demonstração **estendida** (painel, chat com evento aberto, camuflagem no ciclo, checklist 11 itens). **Portão OEM** completo. Anexo: [`anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md`](anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md) |
| [`pwa_paliativo_pre_ios-28_10_26-11_21.md`](pwa_paliativo_pre_ios-28_10_26-11_21.md) | **Linha 9 (concorrente explícita desde 28/10/2026 11:21)** — **PWA paliativo pré-iOS**. **S0–S4 `[x]`** · próximo **S5.P1** (homologação). Anexo: [`anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`](anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md) |
| [`anexos/`](anexos/) | `S0`–`S5` (auditoria) · `OEM_alarme_background` · `DP_checklist_*` · `PWA_matriz_roteamento_aceitacao` · `PWA_https_checklist` · `RF1` · `RF3`–`RF5` · `CO1`–`CO4` · `SL1` · `PF0`, `PF3`–`PF6` |

**Nesta sessao (28/10/2026 16:30):** Linha 9 **S5.P1 parcial**. Reparos de convite, alarme do proprio disparo, instalacao desktop/tablet e VAPID prontos para rebuild. Sessao [`../geral/SESSAO_2026-10-28_pwa_s5_vapid.md`](../geral/SESSAO_2026-10-28_pwa_s5_vapid.md).

**Nesta sessao (28/10/2026 12:16):** Linha 9 **S4 `[x]`** (Safari + Web Push best-effort). Sessao [`../geral/SESSAO_2026-10-28_pwa_s4_install_push.md`](../geral/SESSAO_2026-10-28_pwa_s4_install_push.md). Proximo: **S5.P1**.

**Nesta sessao (28/10/2026 12:14):** Linha 9 **S3 `[x]`**. Sessao [`../geral/SESSAO_2026-10-28_pwa_s3_roteamento.md`](../geral/SESSAO_2026-10-28_pwa_s3_roteamento.md).

**Nesta sessao (28/10/2026 12:15):** Linha 9 **S2 `[x]`**. Sessao [`../geral/SESSAO_2026-10-28_pwa_s2_nucleo.md`](../geral/SESSAO_2026-10-28_pwa_s2_nucleo.md).

**Nesta sessao (28/10/2026 11:58):** Linha 9 **S1 `[x]`**. Sessao [`../geral/SESSAO_2026-10-28_pwa_s1_shell.md`](../geral/SESSAO_2026-10-28_pwa_s1_shell.md).

**Nesta sessao (28/10/2026 11:50):** Linha 9 **S0 `[x]`**. Sessao [`../geral/SESSAO_2026-10-28_pwa_s0_contrato.md`](../geral/SESSAO_2026-10-28_pwa_s0_contrato.md). GLPI homolog ticket 5621.

**Nesta sessao (28/10/2026 11:21):** PO pediu plano da **PWA paliativa** (nao AWS): usabilidade iOS/outras bases com recursos possiveis; APK permanece vertente Android completa; portal rotea Android→APK e iOS/incomum→PWA. Criada **Linha 9** concorrente. Linha vigente segue Auditoria (**S2.P8**).

**Nesta sessao (26/10/2026 11:56):** teste da demonstração pânico essencial passou integralmente (checklist 1–9). Login no Android 10 do Motorola G8 Power Lite voltou depois do cruzamento Certum Trusted Network CA na cadeia do nginx. Próximo da Linha 7: **S2.P1** (Linha 8 ou OEM).

**Nesta sessao (19/10/2026 11:21):** **PEND-20261019-001** refinada: checkbox de ciencia das autoaprovacoes; modelo (campo, prazo ou outro) so depois de estudo, antes do codigo.

**Nesta sessao (19/10/2026 10:47):** Linha 7 adaptada a `autoApproveContactSignup` (`40939cd`): demo sem operador se os dois checkboxes estiverem ligados. Aviso/aprovacao remota do admin = **PEND-20261019-001**.

**Nesta sessao (19/10/2026 09:53):** Linha 7 **essencial** (sem painel na plateia) + Linha 8 **estendida** (ex-básico, renomeada).

**Nesta sessao (19/10/2026 08:59):** primeira versão da demo básica (agora Linha 8 estendida). Produção-teste; SMS real; portão OEM 1–4 e 6–10.

**Nesta sessao (14/10/2026 12:39):** decisao hibrida OEM — **B** (S0+Guia Xiaomi → Auditoria **S2.P8**) + **A** (restante = Linha 6 concorrente). Proximo na Auditoria vida-contato: S2.P8 atomo mic.

**Nesta sessao (14/10/2026 11:51):** diagnostico OEM/alarme background virado plano otimizado `protecao_oem_alarme_background-14_10_26-11_51.md`.

**Nesta sessão (13/10/2026 14:45):** deploy S0 na VM067 OK após fix de import circular `SamuModule` (`36d2474`). Aceite: busca por similaridade (S0.P3) aprovada; busca SIGS (S0.P5) não retorna — sem chamada SIGS no log. Achado fora da S0: `GET /stations/me` → 500 (`Unknown field active` em `User`).

**Nesta sessão (13/10/2026):** decisão A da linha de produção — Auditoria Corretiva vira a linha vigente e OSRM + rastro (PR/PH) é arquivado em [`../legados/`](../legados/). Plano GLPI F/S/P removido desta pasta (fonte no pmf-dev-kit). GLPI: validador de árvore F/S/P (`tools/glpi/bin/glpi-tree-validate`, commit `6935d84`) e sync `origin`/`gitness` — [`SESSAO_2026-10-13_linha_producao_auditoria_glpi.md`](../geral/SESSAO_2026-10-13_linha_producao_auditoria_glpi.md).

**Nesta sessao (22/09/2026):** Sobre + plano SL — [`SESSAO_2026-09-22_sobre_sala_socorro.md`](../geral/SESSAO_2026-09-22_sobre_sala_socorro.md). APK USB 2.14 vc55 — [`SESSAO_2026-09-22_apk_usb_vitaguard.md`](../geral/SESSAO_2026-09-22_apk_usb_vitaguard.md).

**Nesta sessao (24/09/2026 14:19):** hotfix fora de SL — exclusao de APK no Centro de Distribuicao, perfil obrigatorio na aprovacao e importacao cadastral SIGS (VitaGuard 2.19 / vc60, painel 0.2.5 build 5).

**Nesta sessao (25/09/2026):** anexo PROTEGE conferido; PEND-20260925-001…006 `[x]` (higiene Git, README, RIPD minuta). **PEND-20260925-007** roadmap aberto. Abertas **PEND-20260925-008** (cadastro: celular + perfil) e **009** (SMS/e-mail na aprovação). Mural SAMU segue **PEND-20260923-002**.

**Nesta sessao (25/09/2026 13:26):** hotfix — quadro Opções de Cadastro, aprovação automática de Usuário pânico e rótulos do painel de configurações em português (painel 0.2.6 build 6).

**Nesta sessao (25/09/2026 13:45):** PEND-20260925-008 e 009 no código (celular e perfil no cadastro público; SMS e e-mail na aprovação). Painel 0.2.7 build 7. **PEND-20260925-007** segue índice. Mural SAMU segue **PEND-20260923-002**.

**Nesta sessao (29/09/2026 16:47):** análise do perfil Contato (falhas de acesso, vínculo sem aceite, pânico bloqueado para titular que é contato) e criação da Linha 5 PF. Próximo: **PF0** (hotfixes) e **PF1** (inventário read-only no VM067).

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
