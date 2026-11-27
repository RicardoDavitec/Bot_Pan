# Plano: Demonstracao panico basico estendida

> Criado: 19/10/2026 08:59 · Renomeado: 19/10/2026 09:53 · Modulo: `mobile` + `web` (painel)
> Arquivo: `demonstracao_panico_basico_estendida-19_10_26-08_59.md`
> **Linha 8 — concorrente explicita** (decisao PO 19/10/2026). Versao **com painel, chat e camuflagem no ciclo**.
> Fase minima (sem plateia no painel): [`../legados/demonstracao_panico_essencial-19_10_26-09_53.md`](../legados/demonstracao_panico_essencial-19_10_26-09_53.md) = **Linha 7 (arquivada 18/11/2026)**.
> Objetivo: provar o **modo Panico integral** (estendido) em producao-teste e abrir o **portao OEM** completo.

## Decisao de linha (19/10/2026)

| Item | Decisao PO |
|------|------------|
| Ambiente | **Producao** = homologacao inicial; contas e dados so de teste (mundo real, carater unico de teste) |
| SMS | **Real** (aprovacao e convites) |
| Camuflagem | No **mesmo ciclo** do disparo; mostrar **alternancia** camuflado ↔ panico normal |
| Chat | **Somente** com evento aberto |
| Evidencia | **So checklist** (sem video obrigatorio) |
| Documentacao | Linha nova paralela neste arquivo + anexo |

### Premissas ja OK (nao bloqueiam a demo)

- Aceite PO do Guia Contato **0.5.0-homologacao** (testes paralelos com cadastros ficticios; impossibilidades de vinculo fisico/SMS contornadas).
- **PEND-E** (tres nomes: Botao do Panico / VitaGuard / Bot Pan) e **PEND-F** (190/192 ausente na UI PENDING / pos-cadastro): registrados; nao bloqueiam.
- Criterio **F4.S25.P6** (proteger `docs/07_doc_academica/manuais/` no `atualizar-kit`): tratado como OK pelo PO na sessao; conferir/gravar no fechamento se ainda faltar no `PRODUCT_OWNED`.

## Objetivo

Roteiro unico + checklist de 11 itens demonstrando cadastro, APK, rede de confianca (2 contatos), disparo, painel ao vivo, resposta dos contatos, chat com evento aberto, encerramento e camuflagem — **antes** de priorizar OEM forte (Linha 6 F4.S21–F4.S23).

## Relacao com outras linhas

| Linha | Papel |
|-------|--------|
| 1 Auditoria F4.S25 | Manuais; Contato 0.5.0 ja adiantado; esta demo nao fecha F4.S25.P3 sozinha |
| 6 OEM | **Bloqueada em prioridade forte** ate o portao deste plano (checklist 1–4 e 6–10 Passou), apos ou em paralelo a Linha 7 |
| 7 Essencial | Demo APK-only (sem painel na plateia) — fazer **antes** desta se quiser custo minimo |
| 8 (esta) | Portao funcional estendido (painel + chat + camuflagem no ciclo) |

## Fora de escopo

- OEM profundo (app morto HyperOS, heartbeat, FSI fail-loud) — so anotar se falhar (item 11 informativo)
- Modo Saude / SIGS / cuidador acionando
- Resposta por SMS do contato (**PEND-20261015-001**)
- iOS · video · dados de cidadaos reais

## Organograma

| Code | Titulo | Status | Plan ini | Plan fim |
|------|--------|--------|----------|----------|
| F4.S20 | Preparacao e dry-run | [ ] | 2026-10-19 09:00 | 2026-10-20 18:00 |
| F4.S20.P1 | APK 2.27 (68) no portal + alinhar build.gradle | [ ] | 2026-10-19 09:00 | 2026-10-19 12:00 |
| F4.S20.P2 | Elenco T/C1/C2/O/A + 3 chips SMS | [ ] | 2026-10-19 13:00 | 2026-10-19 18:00 |
| F4.S20.P3 | Dry-run interno do roteiro | [ ] | 2026-10-20 09:00 | 2026-10-20 18:00 |
| F4.S21 | Demonstracao formal (checklist 11 itens) | [ ] | 2026-10-21 09:00 | 2026-10-22 18:00 |
| F4.S21.P1 | Atos 1–3: cadastro T, APK T, rede C1/C2 | [ ] | 2026-10-21 09:00 | 2026-10-21 13:00 |
| F4.S21.P2 | Atos 4–5: toggle camuflagem + perfil contato | [ ] | 2026-10-21 13:00 | 2026-10-21 15:00 |
| F4.S21.P3 | Ato 6: disparo, painel, respostas, chat, encerramento, 2o ciclo camuflado | [ ] | 2026-10-21 15:00 | 2026-10-22 13:00 |
| F4.S21.P4 | Preencher checklist 1–11 (Passou/Falhou/Contornado) | [ ] | 2026-10-22 13:00 | 2026-10-22 18:00 |
| F4.S22 | Aceite e portao OEM | [ ] | 2026-10-23 09:00 | 2026-10-23 18:00 |
| F4.S22.P1 | Decisao PO: portao OEM Sim / Sim com pendencias / Nao | [ ] | 2026-10-23 09:00 | 2026-10-23 13:00 |
| F4.S22.P2 | Registrar resultado + liberar ou manter bloqueio da Linha 6 | [ ] | 2026-10-23 13:00 | 2026-10-23 18:00 |


Replanejado em 27/11/2026: estes P **nao** ganham janela futura propria. A execucao de plateia esta em L12 **F4.S51** (03/12 08:00–04/12 10:00). Os comentarios glpi voltam ao plano original de outubro para o espelho do chamado 15817 nao criar TicketTask em paralelo.

Detalhe do roteiro e checklist: [`anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md`](./anexos/DP_checklist_demonstracao_panico_estendida-19_10_26.md)

## Fases e tarefas

### F4.S20 — Preparacao e dry-run

- [ ] **F4.S20** Preparacao e dry-run
  Garantir APK no portal, elenco com SMS real e um ensaio sem plateia.
  Aceite: dry-run percorre atos 1–6 sem bloqueio estrutural (SMS chega; portal serve APK).
  <!-- glpi-legacy: was="S0" -->
    <!-- glpi: code="F4.S20" plan_start="2026-10-19 09:00" plan_end="2026-10-20 18:00" -->

  - [ ] **F4.S20.P1** APK no portal
    Criterio: variante `vitaguard` **2.27 (68)** publicada em `/portal/app`; `app.config.js` e `android/app/build.gradle` alinhados.
    <!-- glpi-legacy: was="S0.P1" -->
    <!-- glpi: code="F4.S20.P1" plan_start="2026-10-19 09:00" plan_end="2026-10-19 12:00" -->

  - [ ] **F4.S20.P2** Elenco e chips
    Criterio: contas T (Usuario panico), C1/C2 (Contato), O, A; tres celulares com SMS; aviso verbal dos tres nomes do sistema.
    <!-- glpi-legacy: was="S0.P2" -->
    <!-- glpi: code="F4.S20.P2" plan_start="2026-10-19 13:00" plan_end="2026-10-19 18:00" -->

  - [ ] **F4.S20.P3** Dry-run
    Criterio: percorrer o anexo uma vez; anotar contornos; checklist em branco pronto para a formal.
    <!-- glpi-legacy: was="S0.P3" -->
    <!-- glpi: code="F4.S20.P3" plan_start="2026-10-20 09:00" plan_end="2026-10-20 18:00" -->

### F4.S21 — Demonstracao formal

- [ ] **F4.S21** Demonstracao formal
  Executar o roteiro do anexo; evidência = checklist dos 11 itens.
  Aceite: itens **1–4** e **6–10** marcados Passou (5 e 11 informativos).
  <!-- glpi-legacy: was="S1" -->
    <!-- glpi: code="F4.S21" plan_start="2026-10-21 09:00" plan_end="2026-10-22 18:00" -->

  - [ ] **F4.S21.P1** Cadastro, APK titular, rede de 2 contatos
    Criterio: atos 1–3 do anexo; SMS real de aprovacao e convite; Aceitar em Apoio → Convites.
    <!-- glpi-legacy: was="S1.P1" -->
    <!-- glpi: code="F4.S21.P1" plan_start="2026-10-21 09:00" plan_end="2026-10-21 13:00" -->

  - [ ] **F4.S21.P2** Toggle camuflagem e perfil contato
    Criterio: atos 4–5; C1/C2 sem botao de panico.
    <!-- glpi-legacy: was="S1.P2" -->
    <!-- glpi: code="F4.S21.P2" plan_start="2026-10-21 13:00" plan_end="2026-10-21 15:00" -->

  - [ ] **F4.S21.P3** Ciclo de socorro + chat + camuflagem
    Criterio: ato 6 — disparo normal → painel → respostas C → chat com evento aberto → encerramento O → segundo disparo apos encerrar o 1o com camuflagem ligada → voltar ao modo normal.
    <!-- glpi-legacy: was="S1.P3" -->
    <!-- glpi: code="F4.S21.P3" plan_start="2026-10-21 15:00" plan_end="2026-10-22 13:00" -->

  - [ ] **F4.S21.P4** Checklist 1–11 preenchido
    Criterio: cada item Passou / Falhou / Contornado com observacao curta; sem video obrigatorio.
    <!-- glpi-legacy: was="S1.P4" -->
    <!-- glpi: code="F4.S21.P4" plan_start="2026-10-22 13:00" plan_end="2026-10-22 18:00" -->

### F4.S22 — Aceite e portao OEM

- [ ] **F4.S22** Aceite e portao OEM
  PO decide liberacao da prioridade forte da Linha 6.
  Aceite: decisao registrada neste plano (ou SESSAO_*) e README de planos_ativos atualizado.
  <!-- glpi-legacy: was="S2" -->
    <!-- glpi: code="F4.S22" plan_start="2026-10-23 09:00" plan_end="2026-10-23 18:00" -->

  - [ ] **F4.S22.P1** Decisao do portao
    Criterio: **Sim** | **Sim com pendencias** | **Nao** — com base nos itens 1–4 e 6–10.
    <!-- glpi-legacy: was="S2.P1" -->
    <!-- glpi: code="F4.S22.P1" plan_start="2026-10-23 09:00" plan_end="2026-10-23 13:00" -->

  - [ ] **F4.S22.P2** Registrar e encaminhar
    Criterio: se Sim / Sim com pendencias → Linha 6 retoma F4.S21.P1 / fecho F4.S22.P2 OemSettings; se Nao → listar bloqueios no anexo.
    <!-- glpi-legacy: was="S2.P2" -->
    <!-- glpi: code="F4.S22.P2" plan_start="2026-10-23 13:00" plan_end="2026-10-23 18:00" -->

## Portao OEM (resumo)

**Liberar prioridade forte da Linha 6** somente se checklist **1, 2, 3, 4, 6, 7, 8, 9, 10** = Passou.

Itens **5** (toggle camuflagem visivel) e **11** (app morto Xiaomi) sao informativos e nao bloqueiam o portao.

## Proximo passo

1. Roteiro de plateia em **L12 F4.S51** (03/12 08:00–04/12 10:00). Prep local **F4.S20** nao tem segunda janela.
2. Montar elenco **F4.S20.P2** e dry-run **F4.S20.P3** (ou executar via L12 se o PO unificar).
3. Demonstracao formal **F4.S21** com o anexo checklist.
