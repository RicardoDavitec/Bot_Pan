# Plano: Refinamento integração Bot_Pan ↔ CRU (flags, cadastro SIGS, perfis)

> Criado: 18/09/2026 09:53 · Pasta: `planos_ativos` · Arquivo: `refinamento_cadastro_sigs_perfis-18_09_26-09_53.md`
> **Linha 2 (concorrente explícita)** — pedido do operador neste dia. Códigos **F2.S31–F2.S35** (não reutilizar S/R/I).
> **ENCERRADA 18/11/2026 (PO):** F2.S31–F2.S35 `[x]`. Arquivo → `legados/`.
> Espelho SAMU: mesmo arquivo em `samu-operacional/docs/05_progresso/planos_ativos/`.
> RN produto: [`../../01_requisito/Regras_de_negocio_botao_do_panico.md`](../../01_requisito/Regras_de_negocio_botao_do_panico.md)

## Objetivo

1. Fazer as flags I7 **alterarem de fato** TARM e Regulação (hoje a mesa continua no fluxo legado I4).
2. Renomear «TARM media…» → **«TARM intermedia pedido de socorro Pânico»** (e o par Saúde, mesma palavra).
3. Titular Bot_Pan em três perfis; saúde / ambos **exigem matrícula SIGS**; busca completa TARM-like só se o custo for aceito.
4. Listar impacto no APK VitaGuard (F2.S35) — **sim, há alteração de APK** nos perfis e no switch local de saúde.

## Diagnóstico (18/09, Docker novo no ar)

UAT 10:28 — SOS (APK **ou** web Safe Vida / Eventos ao Vivo) com TARM on e Regulação auto **off**: protocolo criado, chat abre, linha entra na **Fila 1 – Regulação inicial**. **Não** entra no Header da TARM. Clicar a linha no regulador **só** preenche o Header global; a ficha **Novo atendimento** TARM permanece vazia.

| Sintoma | Causa no código |
|---------|-----------------|
| Sempre Fila 1 mesmo com TARM on e REG auto off | A fila da regulação lista `AGUARDANDO_REGULACAO` e **não** lista `TARM_REGISTRADO`. Se aparece na Fila 1, o SOS **não** usou `holdAtTarm`. Caminho efetivo = lane `legacy` (I4): `createFromTarm` conclui o TARM na hora. `resolveSosIntakeLane` só devolve `tarm` se `tarmMediatePanic/Health === true` para o `eventType`; senão cai em legado. **«TARM atende direto» não roteia SOS** — só o botão Importar no hub. |
| Re-SOS nos 30 min continua na Fila 1 | `createFromTarm` acha `botPanEventId` e **devolve a ocorrência antiga sem aplicar** `holdAtTarm`. Flag ligada depois do primeiro SOS não corrige o atendimento já criado. |
| Header TARM vazio; só após clique na Fila 1 | Header do shell (`admin-layout` + `useActiveAttendance`) **não** escuta o SOS. Regulação chama `setAttendance` no clique da linha. TARM só chama `setAttendance` **depois de gravar** a ficha 192. `applyPendingSos` preenche campos mas **não** seta o Header. |
| Card «Pedidos Bot_Pan» não aparece | Só busca `status=TARM_REGISTRADO` + `providerType=BOT_PAN`. Com legado, a lista vem vazia — a mesa TARM parece «igual à de antes». |
| Busca SIGS 192 | Intacta (não é o bug deste UAT). |
| Saúde no APK sem cadastro | `healthModeEnabled` local; se o APK mandar `HEALTH` e só o checkbox Pânico estiver on, lane também cai em legado. |

## Organograma

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F2.S31 | Flags efetivas nas mesas + rótulo «intermedia» | [x] | 2026-09-18 09:53 | 2026-09-19 18:00 |
| F2.S31.P1 | Renomear checkboxes media → intermedia | [x] | 2026-09-18 09:53 | 2026-09-18 12:00 |
| F2.S31.P2 | SOS: sem Fila 1 se intermedia on / REG off; reuso honra holdAtTarm | [x] | 2026-09-18 10:00 | 2026-09-19 12:00 |
| F2.S31.P3 | Header + ficha Novo atendimento + chat (sem clique na Fila 1) | [x] | 2026-09-18 14:00 | 2026-09-19 18:00 |
| F2.S32 | RN-BP publicado e cruzado | [x] | 2026-09-18 09:53 | 2026-09-18 18:00 |
| F2.S32.P1 | Documento RN-BP no Bot_Pan | [x] | 2026-09-18 09:53 | 2026-09-18 18:00 |
| F2.S32.P2 | Cruzar RN-INT (rótulo intermedia + SIGS obrigatório saúde) | [x] | 2026-09-18 09:53 | 2026-09-18 18:00 |
| F2.S33 | Três perfis de titular no cadastro | [x] | 2026-09-19 08:00 | 2026-09-22 18:00 |
| F2.S33.P1 | Modelo `PANIC` \| `HEALTH` \| `BOTH` + migração | [x] | 2026-09-19 08:00 | 2026-09-19 18:00 |
| F2.S33.P2 | UI Usuários + Pendentes (sem «Usuário padrão») | [x] | 2026-09-19 14:00 | 2026-09-22 12:00 |
| F2.S33.P3 | Impactos cuidador, hub, SOS, testes | [x] | 2026-09-22 08:00 | 2026-09-22 18:00 |
| F2.S34 | SIGS no cadastro Bot_Pan | [x] | 2026-09-22 08:00 | 2026-09-24 18:00 |
| F2.S34.P1 | Matrícula obrigatória saúde/ambos (gate ativação) | [x] | 2026-09-22 08:00 | 2026-09-23 12:00 |
| F2.S34.P2 | Busca SIGS tipo TARM via M2M SAMU (opção B) | [x] | 2026-09-23 08:00 | 2026-09-24 18:00 |
| F2.S35 | APK VitaGuard alinhado ao cadastro | [x] | 2026-09-22 08:00 | 2026-09-25 18:00 |
| F2.S35.P1 | Remover contradição switch local vs perfil | [x] | 2026-09-22 08:00 | 2026-09-24 18:00 |
| F2.S35.P2 | UI pânico / saúde / ambos + build APK | [x] | 2026-09-24 08:00 | 2026-09-25 18:00 |

---

## Fases

### F2.S31 — Flags visíveis nas mesas

- [x] **F2.S31** TARM e Regulação mudam de comportamento quando as flags I7 estão on.
  Detalhe: [`anexos/F2_S31_flags_mesas_intermedia-18_09_26.md`](./anexos/F2_S31_flags_mesas_intermedia-18_09_26.md)
  <!-- glpi: plan_start="2026-09-18 09:53" plan_end="2026-09-19 18:00" real_start="2026-09-18 10:35" real_end="2026-09-18 10:50" -->

  - [x] **F2.S31.P1** Rótulo **TARM intermedia pedido de socorro Pânico** (e Saúde).
    Criterio: texto na coluna Configurações; RN-INT-14 alinhado.
    <!-- glpi: plan_start="2026-09-18 09:53" plan_end="2026-09-18 12:00" real_start="2026-09-18 10:35" real_end="2026-09-18 10:40" -->

  - [x] **F2.S31.P2** Com TARM-intermedia on e REG auto off, SOS **não** entra na Fila 1. Nada de `legacy` silenciosa; reuso de evento **não** ignora `holdAtTarm`.
    Criterio: UAT APK + web; Fila 1 vazia para esse SOS; ocorrência `TARM_REGISTRADO`.
    <!-- glpi: plan_start="2026-09-18 10:00" plan_end="2026-09-19 12:00" real_start="2026-09-18 10:35" real_end="2026-09-18 10:45" -->

  - [x] **F2.S31.P3** SOS intermedia **abre sozinho** no Header TARM + ficha Novo atendimento + chat (não só o card âmbar; não depender do clique na Fila 1).
    Criterio: protocolo no Header; campos solicitante/paciente/endereço; prontuário se matrícula; busca SIGS 192 intacta.
    <!-- glpi: plan_start="2026-09-18 14:00" plan_end="2026-09-19 18:00" real_start="2026-09-18 10:40" real_end="2026-09-18 10:50" -->

### F2.S32 — RN

- [x] **F2.S32** RN-BP no Git e cruzamento SAMU.
  <!-- glpi: plan_start="2026-09-18 09:53" plan_end="2026-09-18 18:00" real_start="2026-09-18 09:53" real_end="2026-09-18 09:53" -->

  - [x] **F2.S32.P1** Arquivo `docs/01_requisito/Regras_de_negocio_botao_do_panico.md` (clone Bot_Pan).
    Criterio: RN-BP-01…24; custo busca SIGS A vs B; APK.
    <!-- glpi: plan_start="2026-09-18 09:53" plan_end="2026-09-18 18:00" real_start="2026-09-18 09:53" real_end="2026-09-18 09:53" -->

  - [x] **F2.S32.P2** Atualizar `rn_integracao_botpan_samu.md` (intermedia + RN-INT-16).
    Criterio: rótulo intermedia; SIGS obrigatório saúde cruzado com RN-BP-10.
    <!-- glpi: plan_start="2026-09-18 09:53" plan_end="2026-09-18 18:00" real_start="2026-09-18 09:53" real_end="2026-09-18 09:53" -->

### F2.S33 — Perfis

- [x] **F2.S33** Três perfis de titular no cadastro.
  Detalhe: [`anexos/F2_S33_perfis_titular-18_09_26.md`](./anexos/F2_S33_perfis_titular-18_09_26.md)
  <!-- glpi: plan_start="2026-09-19 08:00" plan_end="2026-09-22 18:00" real_start="2026-09-18 10:45" real_end="2026-09-18 10:50" -->

  - [x] **F2.S33.P1** Persistência + migração (`PANIC` existente permanece pânico).
  - [x] **F2.S33.P2** Combos Usuários e Pendentes; aprovação exige perfil.
  - [x] **F2.S33.P3** Cuidador, SOS REG auto, hub, testes.

### F2.S34 — SIGS cadastro

- [x] **F2.S34** Saúde/ambos exigem matrícula; busca **opção B** (TARM via M2M).
  Detalhe: [`anexos/F2_S34_sigs_cadastro_botpan-18_09_26.md`](./anexos/F2_S34_sigs_cadastro_botpan-18_09_26.md)
  <!-- glpi: plan_start="2026-09-22 08:00" plan_end="2026-09-24 18:00" real_start="2026-09-18 10:45" real_end="2026-09-18 10:50" -->

  - [x] **F2.S34.P1** Campo matrícula + gate `ACTIVE`.
  - [x] **F2.S34.P2** Busca tipo TARM via SAMU M2M (não SQL no Bot_Pan). Pedido do operador 18/09.

### F2.S35 — APK

- [x] **F2.S35** VitaGuard obedece o perfil do cadastro.
  Detalhe: [`anexos/F2_S35_apk_vitaguard-18_09_26.md`](./anexos/F2_S35_apk_vitaguard-18_09_26.md)
  <!-- glpi: plan_start="2026-09-22 08:00" plan_end="2026-09-25 18:00" real_start="2026-09-18 10:50" real_end="2026-09-18 10:52" -->

  - [x] **F2.S35.P1** `eventType` e UI conforme `service`; switch local não gera HEALTH em titular pânico.
  - [x] **F2.S35.P2** Titular ambos: switch só se BOTH; web dois botões SOS; versionCode 51. APK `bot_pan_vitaguard_v2.10_vc51_18-09-26_10-52.apk` (USB no PowerShell).

## Ordem

F2.S32 (feito P1) → F2.S31 (bug flags, imediato) → F2.S33 → F2.S34.P1 → F2.S35 → F2.S34.P2 se pedido.

Rollback flags: mestre off. Rollback cadastro: não ativar `BOTH` até F2.S33.P1 migrado.

## Trabalho nos repositórios

| Fase | samu-operacional | Bot_Pan |
|------|------------------|---------|
| F2.S31 | rótulo, roteamento SOS, banner mesas | — (SOS já envia cadastro) |
| F2.S32 | RN-INT | RN-BP |
| F2.S33–F2.S34 | M2M busca SIGS se P2 | cadastro web + Prisma |
| F2.S35 | — | APK |

GLPI retro-scan: sugerido após aceite deste plano (não executado).

## Concluído nesta sessão (hotfix UX)

Eventos ao Vivo: quadro **Interação com SAMU** saiu do header e virou coluna direita recolhível (ao lado do mapa).
