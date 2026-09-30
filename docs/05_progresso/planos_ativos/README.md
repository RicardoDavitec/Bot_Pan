# Planos ativos

Fonte de verdade **somente** da linha de produção em curso. Um plano entra aqui quando está sendo executado; ao encerrar, substituir ou ficar paralelo, `git mv` para `../legados/` **no mesmo ciclo** (anexos daquele plano vão juntos).

Skill `documente-o-plano` grava **novos** planos aqui **só** se forem a linha vigente (ou uma segunda linha concorrente explícita).

| Documento | Papel |
|-----------|--------|
| [`roteamento_osrm_rastro_botpan-16_09_26-10_40.md`](roteamento_osrm_rastro_botpan-16_09_26-10_40.md) | **Linha 1 (vigente)** — PR1–PR5 `[x]` (OSRM + rastro, espelho SAMU) |
| [`tarefas_humanas_osrm_botpan-16_09_26-10_40.md`](tarefas_humanas_osrm_botpan-16_09_26-10_40.md) | Paridade humana da linha 1 — PH1/PH3–PH5 `[x]` · **PH2 `[~]`** (billing GCP) · **PH6 `[~]`** (APK USB ok; falta console + canario) |
| [`refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`](refinamento_cadastro_sigs_perfis-18_09_26-09_53.md) | **Linha 2 (concorrente explícita)** — **RF1–RF5 `[x]`** (opção B SIGS; APK vc51) |
| [`contingencia_operadores_cuidador_chat-21_09_26-11_57.md`](contingencia_operadores_cuidador_chat-21_09_26-11_57.md) | **Linha 3 (concorrente explícita)** — **CO0–CO2 `[x]`** · **CO3 `[~]`** (CO3.P5 chat APK = PEND-20260922-002) |
| [`sala_mensagens_evento_socorro-22_09_26-15_06.md`](sala_mensagens_evento_socorro-22_09_26-15_06.md) | **Linha 4 (concorrente explícita)** — **SL0–SL3 `[x]`** · **SL4 `[~]`** · pendências 009–012 no código 24/09 · mural SAMU em **PEND-20260923-002** |
| [`correcao_perfis_contato_cuidador-29_09_26-16_47.md`](correcao_perfis_contato_cuidador-29_09_26-16_47.md) | **Linha 5 (concorrente explícita)** — **PF0–PF7 `[ ]`** (revisado 30/09): base de teste recriada com schema final; perfis opção B (`role` = tipo de conta, `service` = escopo) + papel `contact` agregável; Contato e Cuidador no «Solicitar cadastro»; busca de contato por nome e convite; SOS com paciente explícito; download com login, log e aprovação com justificativa; limpeza de legados. Revisa CO1.P1 (opção A → B) |
| [`anexos/`](anexos/) | `PR1_rede_osrm.md` · `PH4_visto_runbook.md` · `RF1` · `RF3`–`RF5` · `CO1`–`CO4` · `SL1_sala_evento_socorro-22_09_26.md` · `PF0`, `PF3`–`PF6` |

**Nesta sessao (22/09/2026):** Sobre + plano SL — [`SESSAO_2026-09-22_sobre_sala_socorro.md`](../geral/SESSAO_2026-09-22_sobre_sala_socorro.md). APK USB 2.14 vc55 — [`SESSAO_2026-09-22_apk_usb_vitaguard.md`](../geral/SESSAO_2026-09-22_apk_usb_vitaguard.md).

**Nesta sessao (24/09/2026 14:19):** hotfix fora de SL — exclusao de APK no Centro de Distribuicao, perfil obrigatorio na aprovacao e importacao cadastral SIGS (VitaGuard 2.19 / vc60, painel 0.2.5 build 5).

**Nesta sessao (25/09/2026):** anexo PROTEGE conferido; PEND-20260925-001…006 `[x]` (higiene Git, README, RIPD minuta). **PEND-20260925-007** roadmap aberto. Abertas **PEND-20260925-008** (cadastro: celular + perfil) e **009** (SMS/e-mail na aprovação). Mural SAMU segue **PEND-20260923-002**.

**Nesta sessao (25/09/2026 13:26):** hotfix — quadro Opções de Cadastro, aprovação automática de Usuário pânico e rótulos do painel de configurações em português (painel 0.2.6 build 6).

**Nesta sessao (25/09/2026 13:45):** PEND-20260925-008 e 009 no código (celular e perfil no cadastro público; SMS e e-mail na aprovação). Painel 0.2.7 build 7. **PEND-20260925-007** segue índice. Mural SAMU segue **PEND-20260923-002**.

**Nesta sessao (29/09/2026 16:47):** análise do perfil Contato (falhas de acesso, vínculo sem aceite, pânico bloqueado para titular que é contato) e criação da Linha 5 PF. Próximo: **PF0** (hotfixes) e **PF1** (inventário read-only no VM067).

Arquivo: [`../legados/`](../legados/). Sessões: [`../geral/`](../geral/).
