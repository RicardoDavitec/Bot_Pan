# Sala de mensagens do evento de socorro

> Criado: 22/09/2026 15:06 · Pasta: `planos_ativos` · Arquivo: `sala_mensagens_evento_socorro-22_09_26-15_06.md`
> **Linha 4 (concorrente explícita)** — implementação prevista para 23/09/2026 de manhã. Códigos **SL0–SL5** (não reutilizar S/R/I/RF/CO).
> Espelho SAMU: mesmo nome em `samu-operacional/docs/05_progresso/planos_ativos/` (só a sala comum).
> Não altera o chat direto do cuidador (`CaregiverDirectMessage`) nem o diário CRU (`AttendanceMessage`) como fonte da verdade.

## Objetivo

Enquanto um `PanicEvent` não está `CLOSED`, as pessoas já ligadas àquele socorro trocam mensagens numa sala comum. Duas delas podem abrir, à parte, uma conversa só entre si. Se a integração SAMU estiver ativa e o evento já tiver `samuAttendanceId`, somente a sala comum é espelhada na ocorrência.

## Estado de partida (22/09/2026)

| Peça | Hoje | Não cobre |
| --- | --- | --- |
| `CaregiverDirectMessage` | Par titular/contato ↔ cuidador, permanente | Operador, sala do evento, atualização ao vivo |
| `AttendanceMessage` | Uma sala pública por ocorrência SAMU | Conversa entre duas pessoas; some se a integração está off |
| `PanicEvent` | `OPEN` → `ACKNOWLEDGED` → `CLOSED`; SSE no mapa web | Nenhuma mensagem |

Contato sem conta no aplicativo continua só no SMS/push. Não entra na sala.

## Regras

| ID | Regra |
| --- | --- |
| **SL-R1** | A janela é `status` `OPEN` ou `ACKNOWLEDGED`. Em `CLOSED` ninguém escreve. |
| **SL-R2** | A fonte da verdade é o Botão do Pânico, presa ao `panicEventId`. |
| **SL-R3** | Participantes congelados na abertura: titular; contatos com `contactUserId` e `leftAt` nulo; cuidadores com `CaregiverHealthUser` ativo daquele titular; operador do painel que abrir o evento. |
| **SL-R4** | Sala comum: todos os participantes leem e escrevem. |
| **SL-R5** | Conversa entre duas pessoas: só o par, único naquele evento. A sala comum permanece. |
| **SL-R6** | SAMU recebe só a sala comum, e só com chat da integração ligado e `samuAttendanceId` preenchido. A conversa entre duas pessoas não vai para `AttendanceMessage`. |
| **SL-R7** | Integração desligada ou evento ainda sem importação: a sala funciona inteira no Botão do Pânico. |

## Organograma

| Code | Título | Status | Plan ini | Plan fim |
| --- | --- | --- | --- | --- |
| SL0 | Inventário e contrato | [x] | 2026-09-23 08:00 | 2026-09-23 10:00 |
| SL0.P1 | Confirmar participantes e janela no código atual | [x] | 2026-09-23 08:00 | 2026-09-23 09:00 |
| SL0.P2 | Modelo (sala comum + par) sem migrar chats antigos | [x] | 2026-09-23 09:00 | 2026-09-23 10:00 |
| SL1 | Sala comum no Botão do Pânico | [x] | 2026-09-23 10:00 | 2026-09-23 16:00 |
| SL1.P1 | Persistência e API no evento | [x] | 2026-09-23 10:00 | 2026-09-23 12:00 |
| SL1.P2 | Botão no aplicativo (titular, contato, cuidador) | [x] | 2026-09-23 12:00 | 2026-09-23 14:30 |
| SL1.P3 | Botão no painel web (operador, evento ao vivo) | [x] | 2026-09-23 14:30 | 2026-09-23 16:00 |
| SL2 | Conversa entre duas pessoas | [x] | 2026-09-23 16:00 | 2026-09-24 12:00 |
| SL2.P1 | Abrir ou reabrir o par a partir da sala comum | [x] | 2026-09-23 16:00 | 2026-09-24 10:00 |
| SL2.P2 | Visibilidade só do par no aplicativo e no painel | [x] | 2026-09-24 10:00 | 2026-09-24 12:00 |
| SL3 | Espelho SAMU da sala comum | [x] | 2026-09-24 13:00 | 2026-09-24 18:00 |
| SL3.P1 | Ida e volta só do grupo, com flags atuais | [x] | 2026-09-24 13:00 | 2026-09-24 16:00 |
| SL3.P2 | Prova de que o par não entra em `AttendanceMessage` | [x] | 2026-09-24 16:00 | 2026-09-24 18:00 |
| SL4 | UAT da janela | [ ] | 2026-09-25 08:00 | 2026-09-25 12:00 |
| SL4.P1 | Evento aberto, fechado, integração on e off | [ ] | 2026-09-25 08:00 | 2026-09-25 12:00 |
| SL5 | Encerramento | [ ] | após SL4 | — |
| SL5.P1 | `git mv` para `legados/` com o anexo | [ ] | após SL4 | — |

---

## Fases

### SL0 — Inventário

- [x] **SL0** Contrato antes de tabela nova.
  Detalhe: `[anexos/SL1_sala_evento_socorro-22_09_26.md](./anexos/SL1_sala_evento_socorro-22_09_26.md)`
  - [x] **SL0.P1** Relê `findReceivedOne` (contato e cuidador) e o mapa ao vivo (operador). Registrar que o cuidador hoje só abre evento `HEALTH`.
    Critério: anexo com a lista de quem entra e quem fica de fora.
    Decisão: cuidador entra na sala de qualquer evento do titular; a ficha do evento continua só `HEALTH`.
    <!-- glpi: plan_start="2026-09-23 08:00" plan_end="2026-09-23 09:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **SL0.P2** Esboço Prisma: mensagem de grupo e mensagem de par, ambas com `panicEventId`. Sem reuso de `CaregiverDirectMessage`.
    Critério: campos e índices no anexo. Migration `20260923080000_panic_event_room` aplicada.
    <!-- glpi: plan_start="2026-09-23 09:00" plan_end="2026-09-23 10:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### SL1 — Sala comum

- [x] **SL1** Todos os participantes no mesmo fio enquanto o evento não está `CLOSED`.
  - [x] **SL1.P1** API autenticada: listar e enviar na sala comum; recusa escrita se `CLOSED`; recusa quem não está no snapshot.
    Critério: teste de titular, contato com conta, cuidador vinculado, operador e estranho (404/403).
    <!-- glpi: plan_start="2026-09-23 10:00" plan_end="2026-09-23 12:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **SL1.P2** Aplicativo: acesso a partir do evento recebido ou do próprio chamado. Atualização sem depender só de reabrir a tela.
    Critério: mensagem do titular aparece para o contato com o evento ainda `ACKNOWLEDGED`.
    <!-- glpi: plan_start="2026-09-23 12:00" plan_end="2026-09-23 14:30" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **SL1.P3** Painel: no evento ao vivo, o operador entra na mesma sala. Subir `version` e `panelBuild` do painel web nessa entrega.
    Critério: operador escreve e o aplicativo mostra o carimbo de operador.
    <!-- glpi: plan_start="2026-09-23 14:30" plan_end="2026-09-23 16:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### SL2 — Duas pessoas

- [x] **SL2** Conversa à parte, só entre dois participantes já da sala.
  - [x] **SL2.P1** Ação na sala comum: escolher a outra pessoa e abrir o par. Segundo pedido do mesmo par reabre o fio.
    Critério: um par por evento; texto não aparece na sala comum.
    <!-- glpi: plan_start="2026-09-23 16:00" plan_end="2026-09-24 10:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **SL2.P2** Terceiro participante, inclusive operador que não é do par, não lista essas mensagens.
    Critério: teste de isolamento.
    <!-- glpi: plan_start="2026-09-24 10:00" plan_end="2026-09-24 12:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### SL3 — Espelho SAMU

- [x] **SL3** Só a sala comum cruza para a ocorrência, e só com a integração ativa.
  Detalhe no espelho SAMU do mesmo arquivo.
  - [x] **SL3.P1** Com `features.chat` e `samuAttendanceId`, mensagem da sala comum segue a ponte já usada pelo chat CRU. Mensagem escrita no SAMU volta para a sala comum.
    Critério: ida e volta sem duplicar o histórico local quando a flag está off.
    <!-- glpi: plan_start="2026-09-24 13:00" plan_end="2026-09-24 16:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **SL3.P2** Conversa entre duas pessoas não gera linha em `AttendanceMessage`.
    Critério: teste negativo em `panic-event-room.service.spec.ts` (par não chama o SAMU).
    <!-- glpi: plan_start="2026-09-24 16:00" plan_end="2026-09-24 18:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### SL4 — UAT

- [ ] **SL4** Homolog da janela.
  - [ ] **SL4.P1** Casos: evento `OPEN`, `ACKNOWLEDGED`, `CLOSED` (só leitura ou recusa de escrita); integração off; integração on com e sem `samuAttendanceId`; contato sem conta fora da sala.
    <!-- glpi: plan_start="2026-09-25 08:00" plan_end="2026-09-25 12:00" -->

### SL5 — Encerramento

- [ ] **SL5** Com SL4 `[x]`, `git mv` deste plano e do anexo para `legados/`.

## Fora deste plano

- Chat direto do cuidador no dia a dia (permanece).
- Conversa privada com mesa ou viatura do SAMU (não há aba para isso; fica para depois de SL4 se o PO pedir).
- Implementação nesta sessão de 22/09: nenhuma.
