# Plano de contingência: operadores web, cuidador ↔ titular saúde, chat integrado

> Criado: 21/09/2026 11:57 · Pasta: `planos_ativos` · Arquivo: `contingencia_operadores_cuidador_chat-21_09_26-11_57.md`
> **Linha 3 (concorrente explícita)** — trilha de **mitigação e entrega incremental** após F2.S31–F2.S35 `[x]` e I0–I8 `[x]`. Códigos **F2.S41–F2.S45** (não reutilizar S/R/I/RF).
> **ENCERRADA 18/11/2026 (PO):** UAT sem retorno; S44→**PEND-20261118-002**; S43.P5→inventario UAT / **PEND-20261118-004**. Arquivo → `legados/`.
> Espelho Bot_Pan: mesmo nome em `Bot_Pan/docs/05_progresso/planos_ativos/`.
> RN produto: `Bot_Pan/docs/01_requisito/Regras_de_negocio_botao_do_panico.md` (§6.1–6.2, §9).
> RN integração: `docs/01_requisitos/rn_integracao_botpan_samu.md` (**RN-INT-05**).



## Objetivo

Garantir **caminho seguro de implantação** (feature flags, ordem de dependências, critérios de rollback e UAT) para três frentes ainda **parciais ou só especificadas**:

1. **Perfis de operadores web** — Operador pânico / saúde / pânico & saúde (mural e cadastro, sem poderes de admin global).
2. **Cuidador ligado ao titular saúde** — vínculo `CaregiverHealthUser`, SOS/chat e APK modo `(caregiver)`.
3. **Chat integrado “completo”** — participantes corretos por perfil, respeitando **um** messenger SAMU (`AttendanceMessage`) + canal VitaGuard local onde couber.

Este documento **não substitui** F2.S33/F2.S35 nem I4; define **contingências** se uma frente falhar em homolog, se precisarmos **ativar só um subconjunto** em produção, ou se houver **regressão** em SOS/chat já homologado.

## Estado de partida (21/09/2026)


| Área     | Entregue                                                      | Lacuna / risco                                                                              |
| -------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Titular  | `service` PANIC                                               | HEALTH                                                                                      |
| Cuidador | `role=CUIDADOR`, CRUD admin, `CaregiverHealthUser` no backend | Regra A2 (só HEALTH); titular **BOTH** e UX mobile incompletos; pânico bloqueado no backend |
| Chat I4  | SOS M2M + ponte `USER`                                        | `CONTACT`                                                                                   |
| SAMU     | TARM chat nativo + espelho Bot_Pan                            | Novos `authorKind` ou metadados exigem migração coordenada                                  |




## Princípios de contingência


| ID        | Princípio                                                                                                                                                     |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CO-P1** | **Fail-closed integração:** flags SAMU (`features.sos`, `features.chat`) e mestre Bot_Pan off ⇒ comportamento I2 (sem ponte), nunca meio-termo silencioso.    |
| **CO-P2** | **Ordem fixa:** F2.S41 (operadores) → F2.S42 (cuidador) → F2.S43 (chat ampliado). Inverter F2.S42/F2.S43 só com flag `BOT_PAN_CAREGIVER_CHAT_BETA` documentada no anexo CO4. |
| **CO-P3** | **Compatibilidade legado:** usuários `ADMIN`/`supportOnly` continuam válidos até migração explícita (F2.S41.P4); nunca quebrar login web em massa.               |
| **CO-P4** | **RN-INT-05:** mensagens CRU permanecem em `AttendanceMessage`; VitaGuard não duplica histórico SAMU — no máximo **espelho read-only** ou deep-link aba 192.  |
| **CO-P5** | **Rollback por camada:** desligar flag env → rebuild **somente** do serviço afetado; não `db push` destrutivo em produção sem snapshot.                       |




## Organograma


| Code   | Título                                             | Status | Plan ini         | Plan fim         |
| ------ | -------------------------------------------------- | ------ | ---------------- | ---------------- |
| F2.S40    | Baseline homolog + inventário atores               | [x]    | 2026-09-21 12:00 | 2026-09-22 18:00 |
| F2.S40.P1 | Checklist VM067 pós-F2.S35 (SOS, SIGS, chat I4)       | [x]    | 2026-09-21 12:00 | 2026-09-21 18:00 |
| F2.S40.P2 | Matriz atores publicada (anexo F2.S41)                | [x]    | 2026-09-21 14:00 | 2026-09-22 12:00 |
| F2.S41    | Operadores web Safe Vida                           | [x]    | 2026-09-22 08:00 | 2026-10-03 18:00 |
| F2.S41.P1 | Modelo persistência + migração legado              | [x]    | 2026-09-22 08:00 | 2026-09-24 18:00 |
| F2.S41.P2 | Matriz `permissions.ts` / rotas admin              | [x]    | 2026-09-24 08:00 | 2026-09-26 18:00 |
| F2.S41.P3 | UI cadastro usuários (rótulos operador)            | [x]    | 2026-09-26 08:00 | 2026-09-29 18:00 |
| F2.S41.P4 | Script migração + rollback CSV                     | [x]    | 2026-09-29 08:00 | 2026-10-01 18:00 |
| F2.S41.P5 | UAT operador (mural, sem master)                   | [x]    | 2026-10-01 08:00 | 2026-10-03 18:00 |
| F2.S42    | Cuidador ↔ titular saúde                           | [x]    | 2026-09-29 08:00 | 2026-10-10 18:00 |
| F2.S42.P1 | Regras BOTH + validação API                        | [x]    | 2026-09-29 08:00 | 2026-10-01 18:00 |
| F2.S42.P2 | Admin vínculo + listagem titulares HEALTH/BOTH     | [x]    | 2026-10-01 08:00 | 2026-10-03 18:00 |
| F2.S42.P3 | APK modo cuidador (SOS saúde, sem pânico)          | [x]    | 2026-10-03 08:00 | 2026-10-08 18:00 |
| F2.S42.P4 | UAT cuidador + titular + operador saúde            | [x]    | 2026-10-08 08:00 | 2026-10-10 18:00 |
| F2.S43    | Chat integrado (participantes + UX)                | [~]    | 2026-10-06 08:00 | 2026-10-24 18:00 |
| F2.S43.P1 | Contrato participantes M2M (incl. cuidador)        | [x]    | 2026-10-06 08:00 | 2026-10-10 18:00 |
| F2.S43.P2 | Bot_Pan: operador web lê/escreve CRU (gated)       | [x]    | 2026-10-10 08:00 | 2026-10-15 18:00 |
| F2.S43.P3 | APK: thread único pós-SOS (MVP) vs dual (fallback) | [x]    | 2026-10-12 08:00 | 2026-10-20 18:00 |
| F2.S43.P4 | SAMU: rótulos TARM cuidador/contato/operador       | [x]    | 2026-10-15 08:00 | 2026-10-22 18:00 |
| F2.S43.P5 | UAT RN-INT-05 ponta a ponta                        | [~]    | 2026-10-20 08:00 | 2026-10-24 18:00 |
| F2.S44    | Rollout, flags e rollback                          | [ ]    | 2026-09-22 08:00 | contínuo         |
| F2.S45    | Encerramento / git mv legado                       | [ ]    | após F2.S41–F2.S43 UAT | —                |


---



## Fases



### F2.S40 — Baseline

- [x] **F2.S40** Homolog congelada como referência antes de CO1.
  Detalhe: `[anexos/F2_S44_rollout_contingencia_rollback-21_09_26.md](./anexos/F2_S44_rollout_contingencia_rollback-21_09_26.md)` (checklist F2.S40.P1).
  - [x] **F2.S40.P1** Repetir UAT mínimo: SOS pânico intermedia, SOS saúde com SIGS, chat I4 APK, busca SIGS M2M (`SAMU_SIGS_TIMEOUT_MS` ≥ 20000).
    Critério: protocolo + `attendanceId`; mensagem ida/volta TARM; sem 503 intermitente na busca pacientes.
    UAT 22/09 10:05: operador confirmou F2.S40.P1, incluindo busca SIGS. Escala do cuidador: [`../../pendencias/CHECKLIST_PENDENCIAS.md`](../../pendencias/CHECKLIST_PENDENCIAS.md) **PEND-20260922-001**.
    <!-- glpi: plan_start="2026-09-21 12:00" plan_end="2026-09-21 18:00" real_start="2026-09-22 08:09" real_end="2026-09-22 10:05" -->
  - [x] **F2.S40.P2** Publicar matriz atores (titular, contato, admin, operador alvo, cuidador, SAMU).
    Critério: anexo `[anexos/F2_S41_matriz_atores_operadores-21_09_26.md](./anexos/F2_S41_matriz_atores_operadores-21_09_26.md)` revisado pelo PO.



### F2.S41 — Operadores web

- [x] **F2.S41** Três perfis operacionais web sem `ADMIN_MASTER`.
  Detalhe: `[anexos/F2_S41_matriz_atores_operadores-21_09_26.md](./anexos/F2_S41_matriz_atores_operadores-21_09_26.md)`
  - [x] **F2.S41.P1** Decisão registrada: **opção A** — manter `role=ADMIN` + novo discriminador UI `operatorProfile` (`PANIC`  `HEALTH`  `BOTH`) mapeando `service`/`supportOnly`; **opção B** — enum `OPERADOR` (Prisma + JWT). Contingência: ship A primeiro; B só se auditoria exigir.
    Critério: ADR no anexo; migration reversível.
    Revisão 29/09/2026: PO escolheu a opção B (`role=OPERADOR`) — execução em [`correcao_perfis_contato_cuidador-29_09_26-16_47.md`](./correcao_perfis_contato_cuidador-29_09_26-16_47.md) PF2.
  - [x] **F2.S41.P2** `canEditManagedUser`, branches mural/eventos, cadastro usuários: operador pânico **não** edita titular saúde-only e vice-versa; BOTH vê união.
    Critério: testes unitários web + API 403 documentados.
  - [x] **F2.S41.P3** Substituir rótulos «Admin Saúde (support)» por «Operador saúde» onde for perfil operacional; master inalterado.
    Critério: Storybook ou captura homolog.
  - [x] **F2.S41.P4** Migração: `supportOnly=true` → Operador saúde; `ADMIN` + `service=PANIC` → Operador pânico; export CSV pré/pós.
    Critério: rollback = reaplicar CSV + flag `BOT_PAN_OPERATOR_PROFILES=false`.
  - [x] **F2.S41.P5** UAT: operador pânico aciona mural pânico; operador saúde vê hub saúde; nenhum acessa config global master.



### F2.S42 — Cuidador ↔ titular saúde

- [x] **F2.S42** Vínculo operacional titular HEALTH/BOTH ↔ cuidador(es).
  Detalhe: `[anexos/F2_S42_cuidador_titular_saude-21_09_26.md](./anexos/F2_S42_cuidador_titular_saude-21_09_26.md)` · spec `Bot_Pan/docs/02-arquitetura/backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md`
  - [x] **F2.S42.P1** API rejeita vínculo a `service=PANIC`; aceita `HEALTH` e `BOTH` (paciente = titular; SOS cuidador = solicitante `CONTACT`).
    Critério: testes `caregivers.service` + panic-events (cuidador não dispara pânico).
  - [x] **F2.S42.P2** UI admin: multi-select titulares elegíveis; indicador «sem cuidador» no titular saúde.
    Critério: CRUD homolog sem orphan `CaregiverHealthUser`.
  - [x] **F2.S42.P3** APK: login cuidador; lista titulares vinculados; SOS saúde com GPS; chat aba 192 quando `attendanceId` presente.
    Critério: build numerado + nota de versão; flag `CAREGIVER_MODE_ENABLED`.
  - [x] **F2.S42.P4** UAT: cuidador fora de horário (grade) — comportamento definido no anexo (avisar vs bloquear SOS).



### F2.S43 — Chat integrado completo

- [x] **F2.S43** Participantes corretos no fluxo pós-SOS, alinhado RN-INT-05.
  - inicio_real: 2026-09-22 08:09
  - fim_real: 2026-11-18 09:13
  Encerrado por decisao PO 18/11 (codigo P1–P4 `[x]`; UAT P5 sem retorno → inventario).
  Detalhe: `[anexos/F2_S43_chat_integrado_rn_int05-21_09_26.md](./anexos/F2_S43_chat_integrado_rn_int05-21_09_26.md)`
  - [x] **F2.S43.P1** Estender contrato M2M se necessário (`displayName`, `patientBotPanUserId` explícito para cuidador/contato); **sem** novo messenger.
    Critério: SAMU + Bot_Pan contract tests verdes.
  - [x] **F2.S43.P2** Painel web operador: embed ou iframe rota SAMU **ou** componente chat M2M (somente com `chat:write` + perfil operador).
    Contingência: se atrasar, operador usa mesa SAMU nativa (sem regressão APK).
  - [x] **F2.S43.P3** APK **MVP integrado:** após SOS, uma aba «Atendimento SAMU» + alerta contatos **somente** para evento pânico local; **fallback F2.S43.P3b:** manter duas abas se flag off.
    Critério: PO aceita MVP ou fallback documentado.
  - [x] **F2.S43.P4** TARM: prefixos `CNT`/`USR`/`OPR` + nome cuidador; paciente SIGS = titular quando matrícula existir (RN-BP-21).
  - [x] **F2.S43.P5** UAT multiator — encerrado PO 18/11 (sem retorno; roteiro no inventario / **PEND-20261118-004**)
    - inicio: 2026-10-20 08:00
    - fim: 2026-10-24 18:00
    - inicio_real: 2026-09-22 08:09
    - fim_real: 2026-11-18 09:13
    <!-- glpi: code="F2.S43.P5" plan_start="2026-11-09 07:30" plan_end="2026-11-09 14:00" real_start="2026-09-22 08:09" real_end="2026-11-18 09:13" -->

    UAT 22/09 10:05: chamado de emergência ok. Chat no VitaGuard sem teclado virtual — **PEND-20260922-002**.
    <!-- glpi: code="F2.S43.P5" plan_start="2026-11-09 07:30" plan_end="2026-11-09 14:00" real_start="2026-09-22 08:09" -->



### F2.S44 — Rollout contínuo

> **18/11/2026:** conteudo preservado em **PEND-20261118-002** (nao arquivar esta linha sem a PEND). Anexo permanece a fonte do detalhe.

- [x] **F2.S44** Flags, ordem de deploy, rollback — extraido para **PEND-20261118-002** (18/11/2026)
  - inicio_real: 2026-11-18 09:08
  - fim_real: 2026-11-18 09:13
  Detalhe: `anexos/F2_S44_rollout_contingencia_rollback-21_09_26.md` (em `legados/anexos/` apos arquivo).

### F2.S45 — Encerramento

- [x] **F2.S45** Encerramento / `git mv` para `legados/` (PO 18/11/2026; UAT residual no inventario).
  - inicio_real: 2026-11-18 09:13
  - fim_real: 2026-11-18 09:20

---



## Riscos e respostas (resumo)


| Risco                        | Gatilho                         | Contingência                                         |
| ---------------------------- | ------------------------------- | ---------------------------------------------------- |
| Regressão SOS I4             | Fila 1 indevida ou Header vazio | Reverter commit F2.S31; flags intermedia off; F2.S40.P1    |
| Operador com poder master    | Bug permissões                  | F2.S41.P4 rollback CSV; hotfix `permissions.ts`         |
| Cuidador aciona pânico       | Evento PANIC do APK cuidador    | Backend já bloqueia; F2.S42.P3 reforço UI               |
| Chat duplicado / divergência | Duas fontes de verdade          | CO-P4: desligar espelho; só SAMU                     |
| SIGS timeout                 | 503 busca pacientes             | `SAMU_SIGS_TIMEOUT_MS`; fila retry admin             |
| Migração Prisma produção     | Índice já existe                | `migrate deploy` seletivo; não repetir F2.S34 push cego |


---



## Dependências entre repos

```mermaid
flowchart LR
  F2.S41[F2.S41 Operadores Bot_Pan web/API]
  F2.S42[F2.S42 Cuidador Bot_Pan]
  F2.S43[F2.S43 Chat]
  SAMU[SAMU bridge chat/SOS]

  F2.S41 --> F2.S43
  F2.S42 --> F2.S43
  F2.S43 --> SAMU
  F2.S42 --> SAMU
```



---



## Referências

- I4: `[anexos/I4_chat_sos-16_09_26.md](./anexos/I4_chat_sos-16_09_26.md)`
- Integração: `[integracao_funcional_botpan_samu-16_09_26-16_50.md](./integracao_funcional_botpan_samu-16_09_26-16_50.md)`
- RF encerrado: `[refinamento_cadastro_sigs_perfis-18_09_26-09_53.md](./refinamento_cadastro_sigs_perfis-18_09_26-09_53.md)`

