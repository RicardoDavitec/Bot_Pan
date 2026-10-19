# Plano: Demonstracao panico essencial

> Criado: 19/10/2026 09:53 · Modulo: `mobile` (+ portal web) · Arquivo: `demonstracao_panico_essencial-19_10_26-09_53.md`
> **Linha 7 — concorrente explicita** (decisao PO 19/10/2026 09:53). Fase minima, **sem plateia no painel**.
> Irmã (estendida, com painel/chat/operador): `[demonstracao_panico_basico_estendida-19_10_26-08_59.md](demonstracao_panico_basico_estendida-19_10_26-08_59.md)` = **Linha 8**.

## A. Viabilidade (codigo)


| Passo da demo                                        | Viavel?     | Evidencia / ressalva                                                                                                                                                                                                     |
| ---------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1–3 Cadastro titular + APK + config                  | **Sim**     | Portal signup; `autoApprovePanicSignup` (default **true**) ativa so **TITULAR + PANIC** (`auth.service.ts` `publicSignupStartsActive`)                                                                                   |
| 4 Convite de contatos                                | **Sim**     | APK Contatos → convite SMS                                                                                                                                                                                               |
| 5 Contato: SMS → cadastro → autorizacao automatica | **Sim** (com checkbox) | `autoApproveContactSignup` (default **false**) no painel Opcoes de Cadastro; se ligado, Contato nasce ACTIVE sem operador |
| 6 Contato: portal APK + config + aceite Apoio        | **Sim**     | Fluxo real: apos ACTIVE, download; aceite em **Apoio → Convites** (nao so no SMS)                                                                                                                                        |
| 7 Titular dispara                                    | **Sim**     | Home panico / camuflagem                                                                                                                                                                                                 |
| 8 Contato reconhece                                  | **Sim**     | `Estou indo ajudar` / `Nao posso atender agora` no APK (`acknowledge-alert`)                                                                                                                                             |
| 9 Titular encerra                                    | **Sim**     | APK: `panicEvents.close` / interruptor (`index.tsx` `deactivatePanic`) — **nao** exige operador                                                                                                                          |
| Painel em background                                 | **Sim**     | Continua registrando eventos/logs; plateia nao abre; O/A so se necessario off-stage (aprovacao Contato)                                                                                                                  |


**Conclusao:** plano essencial e **viavel** sem operador na plateia se `autoApprovePanicSignup` e `autoApproveContactSignup` estiverem ligados. Default do Contato e **desligado** (opt-in na demo). Demais recursos permanecem no sistema mas **fora desta fase**.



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
- Resposta por SMS (**PEND-20261015-001**)



## Organograma


| Code  | Titulo                                                           | Status | Plan ini         | Plan fim         |
| ----- | ---------------------------------------------------------------- | ------ | ---------------- | ---------------- |
| S0    | Prep bastidores (APK, auto-aprovacao titular, chips)             | [ ]    | 2026-10-19 10:00 | 2026-10-20 12:00 |
| S0.P1 | Confirmar APK 2.27 no portal + `autoApprovePanicSignup`          | [ ]    | 2026-10-19 10:00 | 2026-10-19 12:00 |
| S0.P2 | Elenco T + ≥1 contato; protocolo bastidores para Contato PENDING | [ ]    | 2026-10-19 13:00 | 2026-10-19 18:00 |
| S0.P3 | Dry-run essencial (sem plateia)                                  | [ ]    | 2026-10-20 09:00 | 2026-10-20 12:00 |
| S1    | Demonstracao essencial (checklist 9 itens)                       | [ ]    | 2026-10-20 13:00 | 2026-10-21 18:00 |
| S1.P1 | Passos 1–3 titular                                               | [ ]    | 2026-10-20 13:00 | 2026-10-20 15:00 |
| S1.P2 | Passos 4–6 contatos                                              | [ ]    | 2026-10-20 15:00 | 2026-10-21 12:00 |
| S1.P3 | Passos 7–9 disparo, reconhecimento, encerramento titular         | [ ]    | 2026-10-21 13:00 | 2026-10-21 18:00 |
| S2    | Aceite da fase essencial                                         | [ ]    | 2026-10-22 09:00 | 2026-10-22 12:00 |
| S2.P1 | Checklist 1–9 Passou → liberar ensaio da Linha 8 ou OEM leve     | [ ]    | 2026-10-22 09:00 | 2026-10-22 12:00 |


Detalhe: `[anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md](./anexos/DP_checklist_demonstracao_panico_essencial-19_10_26.md)`

## Fases e tarefas



### S0 — Prep bastidores

- [ ] **S0** Prep bastidores
  APK no portal; titular panico auto-aprovado; combinado quem aprova Contato off-stage; dry-run.
  - [ ] **S0.P1** Portal e config
    Criterio: APK vitaguard 2.27 (68); Config com auto-aprovacao de Usuario panico ligada; painel sobe sozinho (sem roteiro de plateia).
  - [ ] **S0.P2** Elenco e bastidores
    Criterio: T + C1 (C2 opcional); chips SMS; pessoa off-stage pronta para ativar Contato PENDING em < 1 min.
  - [ ] **S0.P3** Dry-run
    Criterio: percorrer os 9 passos do anexo uma vez.



### S1 — Demonstracao essencial

- [ ] **S1** Demonstracao essencial
  Plateia ve so portal + APKs. Painel nao e projetado.
  Aceite: checklist 1–9 Passou (ou Contornado aceito pelo PO).
  - [ ] **S1.P1** Titular (passos 1–3)
  - [ ] **S1.P2** Contatos (passos 4–6)
  - [ ] **S1.P3** Evento (passos 7–9)
    Criterio: T dispara; C reconhece no app; T encerra no APK.



### S2 — Aceite

- [ ] **S2** Aceite da fase essencial
  - [ ] **S2.P1** Decisao
    Criterio: Sim → seguir para Linha 8 (estendida) e/ou portao OEM; Nao → listar falhas no anexo.



## Proximo passo

1. Confirmar com o PO o contorno **bastidores para Contato PENDING** (ou pedir mudanca de produto).
2. Executar **S0.P1** e dry-run **S0.P3**.
3. Demo formal **S1** com o checklist essencial.

