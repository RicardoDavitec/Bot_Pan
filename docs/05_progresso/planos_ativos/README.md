# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`auditoria_corretiva_botpan-01_10_26-10_32.md`](auditoria_corretiva_botpan-01_10_26-10_32.md) | **Linha 1 (vigente desde 13/10/2026, decisão A)** — Auditoria corretiva **F2.S1–F2.S5** + manuais **F1.S1** (ex-S0–S5). **F2.S1 `[~]`** · **F2.S2** codigo `[x]` · **F2.S3** inclui **F2.S3.P8** (hotfix mic + Guia Xiaomi). Proximo vida do contato: **F2.S3.P8** |
| [`refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`](refinamento_cadastro_sigs_perfis-18_09_26-09_53.md) | **Linha 2 (concorrente explícita)** — **F2.S31–F2.S35 `[x]`** (ex-RF1–RF5; opcao B SIGS; APK vc51) |
| [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](contingencia_operadores_cuidador_chat-21_09_26-11_57.md) | **Linha 3 (concorrente explícita)** — **F2.S40–F2.S42 `[x]`** · **F2.S43 `[~]`** (ex-CO0–CO3; F2.S43.P5 chat APK = PEND-20260922-002) |
| [`sala_mensagens_evento_socorro-22_09_26-15_06.md`](sala_mensagens_evento_socorro-22_09_26-15_06.md) | **Linha 4 (concorrente explícita)** — **F2.S50–F2.S53 `[x]`** · **F2.S54 `[~]`** (ex-SL0–SL4) · mural SAMU em **PEND-20260923-002** |
| [`correcao_perfis_contato_cuidador-29_09_26-16_47.md`](correcao_perfis_contato_cuidador-29_09_26-16_47.md) | **Linha 5 (concorrente explícita)** — **F2.S60–F2.S64, F2.S66 `[x]`** · **F2.S65 `[ ]`** · **F2.S67 `[~]`** (ex-PF0–PF7) |
| [`protecao_oem_alarme_background-14_10_26-11_51.md`](protecao_oem_alarme_background-14_10_26-11_51.md) | **Linha 6 (concorrente explícita desde 14/10/2026)** — OEM/alarme background (**F2.S120+**, ex-S0…). Portoes Linhas 7/8. Anexo [`anexos/OEM_alarme_background-14_10_26.md`](anexos/OEM_alarme_background-14_10_26.md) |
| [`demonstracao_panico_essencial-19_10_26-09_53.md`](demonstracao_panico_essencial-19_10_26-09_53.md) | **Linha 7** — Demo essencial: **F4.S10–F4.S12 `[x]`** (aceite 26/10). Anexo: [`anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md`](anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md) |
| [`demonstracao_panico_basico_estendida-19_10_26-08_59.md`](demonstracao_panico_basico_estendida-19_10_26-08_59.md) | **Linha 8** — Demo estendida (**F4.S20+**). Anexo: [`anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md`](anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md) |
| [`pwa_paliativo_pre_ios-28_10_26-11_21.md`](pwa_paliativo_pre_ios-28_10_26-11_21.md) | **Linha 9** — PWA paliativo: **F1.S2 + F2.S101–F2.S108 + F2.S109 + F2.S111 `[x]`** · **F2.S110 `[ ]`** (P1 qua 18/11). Homolog **F4.S1** escorregou para 23/11. Anexos: [`anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md`](anexos/PWA_matriz_roteamento_aceitacao-28_10_26.md) · [`anexos/PWA_paridade_visual_apk-03_11_26.md`](anexos/PWA_paridade_visual_apk-03_11_26.md) |
| [`migracao_padrao_documentacao_12-10_11_26-14_23.md`](migracao_padrao_documentacao_12-10_11_26-14_23.md) | **Linha 10 (concorrente explícita desde 10/11/2026)** — Migração docs padrão 12 (**F1.S90** `[x]`) + dados Prisma (**F1.S91** `[x]`). Anexo: [`anexos/F1_S90_inventario_migracao_docs-10_11_26.md`](anexos/F1_S90_inventario_migracao_docs-10_11_26.md) |
| [`anexos/`](anexos/) | Prefixo v2 `F#_S#_*` (auditoria/RF/CO/SL/PF) · `OEM_*` · `DP_*` · `PWA_*` · mapa: `docs/06_glpi/retro-scans/migrate-codes-20261103-1309.json` |

**Nesta sessao (13/11/2026 12:10):** Grok Bot sexta. Fecharam na semana **F1.S90** (P0–P3) e **F1.S91** (P1–P3), ja `[x]` desde 10/11; canal SMS do chip (13/11) segue excecao sem P. A fila W46 inteira escorregou (F2.S43.P5, F2.S54.P1, F2.S122.P2, F2.S110.P1–P4, F4.S1.P1–P2). Reestimado desde seg 16/11; sex 20/11 (Consciencia Negra) sem alocacao. Cronograma: [`../quadros_semanais/cronograma_planos_ativos-13_11_26.md`](../quadros_semanais/cronograma_planos_ativos-13_11_26.md). Proximo da fila: **F2.S43.P5** (seg 16/11 07:30). Proximo da linha 1 segue **F2.S3.P8**. GLPI 15817: dry-run local; apply de producao nao rodou nesta estacao (sem `~/.secrets/glpi.env`).

**Nesta sessao (13/11/2026 11:40):** teste de conexao do chip aceitou usuario e senha. Registro em [`../geral/SESSAO_2026-11-13_sms_chip_algar.md`](../geral/SESSAO_2026-11-13_sms_chip_algar.md). Mesma excecao de gate (sem P novo). Proximo da linha 1 segue **F2.S3.P8**.

**Nesta sessao (13/11/2026 11:38):** exemplo de ambiente do chip Algar permanece comentado no `.env.example`. A senha fica fora do git. Mesma excecao de gate (sem P novo). Proximo da linha 1 segue **F2.S3.P8**.

**Nesta sessao (13/11/2026 10:41):** o teste de conexao do chip passa a chamar `GET /devices` (a senha entra na conferencia) e o painel explica senha recusada, campo vazio e botao Exibir senha. Mesma excecao de gate de 08:25 (pedido direto, sem P novo). Proximo da linha 1 segue **F2.S3.P8**.

**Nesta sessao (13/11/2026 08:25):** canal SMS do chip Algar no painel, Twilio como alternativa. Pedido direto, fora do checklist da auditoria (excecao de gate: sem P novo). Proximo da linha 1 segue **F2.S3.P8**.

**Nesta sessao (06/11/2026 12:15):** Grok Bot sexta — espelho GLPI **15817** da semana **09–13/11** (`gravadas=9`). Cronograma vigente mantido (`cronograma_planos_ativos-05_11_26`). Proximo: **F2.S43.P5** (seg 09/11). Automacao Cursor: rascunho pronto; salvar no Agents Window (cron `0 12 * * 5`).

**Nesta sessao (04/11/2026 11:55):** **F2.S109 `[x]`** (P1–P4) + detalhe/audio em recebidos; **PEND-20261104-001** mapa. Sessao [`../geral/SESSAO_2026-11-04_pwa_s109_sala_samu.md`](../geral/SESSAO_2026-11-04_pwa_s109_sala_samu.md). Proximo: **F2.S110.P1**.

**Nesta sessao (04/11/2026 09:29):** hotfix titulo PWA — so VitaGuard; camuflado = Calorias Facil (F2.S111). Proximo: **F2.S109.P1**.

**Nesta sessao (04/11/2026 08:35):** **F2.S111 `[x]`** — modo camuflado PWA + RN-043/044. Sessao [`../geral/SESSAO_2026-11-04_pwa_s111_camuflagem.md`](../geral/SESSAO_2026-11-04_pwa_s111_camuflagem.md). Proximo: **F2.S109.P1**.

**Nesta sessao (04/11/2026 07:01):** **F2.S108 `[x]`** — configuracoes, senha, dispositivos e historico. Sessao [`../geral/SESSAO_2026-11-04_pwa_s108_config.md`](../geral/SESSAO_2026-11-04_pwa_s108_config.md).

**Nesta sessao (04/11/2026 06:58):** **F2.S107 `[x]`** — contatos, convite, apoio e detalhe. Sessao [`../geral/SESSAO_2026-11-04_pwa_s107_contatos.md`](../geral/SESSAO_2026-11-04_pwa_s107_contatos.md).

**Nesta sessao (04/11/2026 06:55):** **F2.S106 `[x]`** — panico autossuficiente. Sessao [`../geral/SESSAO_2026-11-04_pwa_s106_socorro.md`](../geral/SESSAO_2026-11-04_pwa_s106_socorro.md).

**Nesta sessao (03/11/2026 15:11):** **F2.S105 `[x]`** — casca visual da PWA. Sessao [`../geral/SESSAO_2026-11-03_pwa_s105_casca.md`](../geral/SESSAO_2026-11-03_pwa_s105_casca.md).

**Nesta sessao (03/11/2026 14:59):** Linha 9 ampliada por pedido do PO — casca visual e funcoes de browser alinhadas ao APK (**F2.S105–F2.S110**). Matriz MVP de 28/10 permanece congelada. Homolog **F4.S1** depois de **F2.S110**.

**Nesta sessao (03/11/2026 14:19):** encerramento — migrate v1→v2 + retro-scan arvore F/S/P (Bot_Pan + toolkit). Sessao [`../geral/SESSAO_2026-11-03_migrate_codes_retro_scan.md`](../geral/SESSAO_2026-11-03_migrate_codes_retro_scan.md). Proximo da Auditoria: **F2.S3.P8**.

**Nesta sessao (03/11/2026 13:09):** migracao codes **v1 → v2** nos planos ativos (`glpi-migrate-codes --scope=docs`). Alias `glpi-legacy: was=...`. Backup `.glpi/.backups/migrate-20261103-130938`. GLPI remoto ainda nao aplicado.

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

**Cronograma reestimado (13/11/2026):** [`../quadros_semanais/cronograma_planos_ativos-13_11_26.md`](../quadros_semanais/cronograma_planos_ativos-13_11_26.md) · quadro [`../quadros_semanais/quadro_semanal-2026_S47.md`](../quadros_semanais/quadro_semanal-2026_S47.md) · retrato 05/11 [`../quadros_semanais/cronograma_planos_ativos-05_11_26.md`](../quadros_semanais/cronograma_planos_ativos-05_11_26.md) · Grok Bot sexta 12:00 [`../geral/GROK_BOT_SEXTA_MEIO_DIA.md`](../geral/GROK_BOT_SEXTA_MEIO_DIA.md).

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
