# Plano: Demonstracao panico essencial

> Criado: 19/10/2026 09:53 · Modulo: `mobile` (+ portal web) · Arquivo: `demonstracao_panico_essencial-19_10_26-09_53.md`
> **Linha 7 — concorrente explicita** (decisao PO 19/10/2026 09:53). Fase minima, **sem plateia no painel**.
> Irmã (estendida, com painel/chat/operador): `[demonstracao_panico_basico_estendida-19_10_26-08_59.md](demonstracao_panico_basico_estendida-19_10_26-08_59.md)` = **Linha 8**.

## A. Viabilidade (codigo)


| Passo da demo                                      | Viavel?                | Evidencia / ressalva                                                                                                                                                                 |
| -------------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1–3 Cadastro titular + APK + config                | **Sim**                | Portal signup; `autoApprovePanicSignup` (default **true**) ativa so **TITULAR + PANIC** (`auth.service.ts` `publicSignupStartsActive`)                                               |
| 4 Convite de contatos                              | **Sim**                | APK Contatos → convite SMS                                                                                                                                                           |
| 5 Contato: SMS → cadastro → autorizacao automatica | **Sim** (com checkbox) | `autoApproveContactSignup` (default **false**) no painel Opcoes de Cadastro; se ligado, Contato nasce ACTIVE sem operador                                                            |
| 6 Contato: portal APK + config + aceite Apoio      | **Sim**                | Fluxo real: apos ACTIVE, download; aceite em **Apoio → Convites** (nao so no SMS)                                                                                                    |
| 7 Titular dispara                                  | **Sim**                | Home panico / camuflagem                                                                                                                                                             |
| 8 Contato reconhece                                | **Sim**                | `Estou indo ajudar` / `Nao posso atender agora` no APK (`acknowledge-alert`)                                                                                                         |
| 9 Titular encerra                                  | **Sim**                | APK: `panicEvents.close` / interruptor (`index.tsx` `deactivatePanic`) — **nao** exige operador                                                                                      |
| Painel em background                               | **Sim**                | Continua registrando eventos/logs; plateia nao abre. Com os dois checkboxes ligados, nenhum operador aprova na hora. Aviso remoto ao admin = **PEND-20261019-001** (fora desta fase) |


**Conclusao (19/10, apos** `40939cd`**):** a demo essencial e **viavel sem operador** se, **antes** da plateia, os dois checkboxes de Opcoes de Cadastro estiverem ligados: `autoApprovePanicSignup` (padrao ligado) e `autoApproveContactSignup` (padrao desligado — ligar e **Salvar**). Saude, panico e saude e cuidador continuam na fila e **nao** entram neste roteiro. Aviso/aprovacao remota do administrador ficou em **PEND-20261019-001**.

## Objetivo

Demonstrar o **Botao do Panico essencial** so com portal + APKs (titular e contatos), custo quase zero de acompanhamento, painel autonomo e invisivel a plateia. Evidencia = checklist do anexo.

## Relacao com outras linhas


| Linha       | Papel                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------- |
| 1 Auditoria | Codigo S0–S4 ja `[x]`; S5 manuais em paralelo                                                       |
| 6 OEM       | Prioridade forte ainda condicionada a prova funcional; esta fase e o **primeiro portao** (APK-only) |
| 7 (esta)    | Demo essencial sem painel na plateia                                                                |
| 8 Estendida | Demo com painel, chat, camuflagem no ciclo, portao OEM completo                                     |




## Fora de escopo desta fase

- Interacao ativa O/A na plateia (painel, fila, encerramento por operador, chat/sala)
- Modo Saude / SIGS / cuidador
- OEM app morto / Protecao do aparelho como roteiro
- Resposta por SMS do contato ao alerta (**PEND-20261015-001**)
- Aviso e aprovacao remota do administrador (**PEND-20261019-001**)



## Organograma


| Code  | Titulo                                                       | Status | Plan ini         | Plan fim         |
| ----- | ------------------------------------------------------------ | ------ | ---------------- | ---------------- |
| S0    | Prep (APK, os dois checkboxes de auto-aprovacao, chips)      | [x]    | 2026-10-19 10:00 | 2026-10-20 12:00 |
| S0.P1 | APK 2.27 no portal + ligar auto-aprovacao Panico e Contato   | [x]    | 2026-10-19 10:00 | 2026-10-19 12:00 |
| S0.P2 | Elenco T + ≥1 contato (SMS real); sem operador na plateia    | [x]    | 2026-10-19 13:00 | 2026-10-19 18:00 |
| S0.P3 | Dry-run essencial (sem plateia)                              | [x]    | 2026-10-20 09:00 | 2026-10-20 12:00 |
| S1    | Demonstracao essencial (checklist 9 itens)                   | [x]    | 2026-10-20 13:00 | 2026-10-21 18:00 |
| S1.P1 | Passos 1–3 titular                                           | [x]    | 2026-10-20 13:00 | 2026-10-20 15:00 |
| S1.P2 | Passos 4–6 contatos                                          | [x]    | 2026-10-20 15:00 | 2026-10-21 12:00 |
| S1.P3 | Passos 7–9 disparo, reconhecimento, encerramento titular     | [x]    | 2026-10-21 13:00 | 2026-10-21 18:00 |
| S2    | Aceite da fase essencial                                     | [ ]    | 2026-10-22 09:00 | 2026-10-22 12:00 |
| S2.P1 | Checklist 1–9 Passou → liberar ensaio da Linha 8 ou OEM leve | [ ]    | 2026-10-22 09:00 | 2026-10-22 12:00 |


Detalhe: `[anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md](./anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md)`

Guia da plateia (Usuário pânico e Contato, um só documento): `[../../07_doc_academica/manuais/demonstracao_essencial/guia_demonstracao_essencial.md](../../07_doc_academica/manuais/demonstracao_essencial/guia_demonstracao_essencial.md)` (0.1.0-homologacao, 21/10/2026). Folhas A4: `[usuario_principal.html](../../07_doc_academica/manuais/demonstracao_essencial/impressao/usuario_principal.html)` e `[contato.html](../../07_doc_academica/manuais/demonstracao_essencial/impressao/contato.html)`.

## Fases e tarefas



### S0 — Prep bastidores

- [x] **S0** Prep
  APK no portal; os dois checkboxes de auto-aprovacao ligados e salvos; dry-run sem operador.
  Aceite PO 26/10/2026 11:56: demonstração essencial integral.
  <!-- glpi: code="S0" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->
  - [x] **S0.P1** Portal e config
    Criterio: deploy com `40939cd` (backend + frontend); APK vitaguard 2.27 (68); em `/admin/config` → Opcoes de Cadastro, **Usuario panico** e **Contato** marcados e salvos.
  - [x] **S0.P2** Elenco
    Criterio: T + C1 (C2 opcional); chips SMS; nenhum operador na plateia.
    Cumprido no teste integral de 26/10/2026 (titular e contato no roteiro).
    <!-- glpi: code="S0.P2" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->
  - [x] **S0.P3** Dry-run
    Criterio: percorrer os 9 passos do anexo uma vez.
    PO 26/10/2026 11:56: os 9 passos passaram. Cadeia TLS com cruzamento Certum Trusted Network CA; login no Android 10 ok.
    <!-- glpi: code="S0.P3" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->



### S1 — Demonstracao essencial

- [x] **S1** Demonstracao essencial
  Plateia ve so portal + APKs. Painel nao e projetado.
  Aceite PO 26/10/2026 11:56: checklist 1–9 Passou.
  <!-- glpi: code="S1" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->
  - [x] **S1.P1** Titular (passos 1–3)
    <!-- glpi: code="S1.P1" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->
  - [x] **S1.P2** Contatos (passos 4–6)
    <!-- glpi: code="S1.P2" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->
  - [x] **S1.P3** Evento (passos 7–9)
    Criterio: T dispara; C reconhece no app; T encerra no APK.
    <!-- glpi: code="S1.P3" real_start="2026-10-26 11:25" real_end="2026-10-26 11:56" temporal_source="po" -->



### S2 — Aceite

- [x] **S2** Aceite da fase essencial
  - [x] **S2.P1** Decisao
    Criterio: Sim → seguir para Linha 8 (estendida) e/ou portao OEM; Nao → listar falhas no anexo.



## Proximo passo

1. **S2.P1:** o PO decide se o ensaio seguinte é a Linha 8 (estendida) ou o portão OEM.
2. Aviso remoto ao admin continua em **PEND-20261019-001**.

