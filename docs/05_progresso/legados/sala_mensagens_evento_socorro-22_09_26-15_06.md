# Sala de mensagens do evento de socorro

> Criado: 22/09/2026 15:06 · Pasta: `planos_ativos` · Arquivo: `sala_mensagens_evento_socorro-22_09_26-15_06.md`
> **Linha 4 (concorrente explícita)** — implementação prevista para 23/09/2026 de manhã. Códigos **F2.S50–F2.S55** (não reutilizar S/R/I/RF/CO).
> **ENCERRADA 18/11/2026 (PO):** UAT S54 sem retorno; mural segue **PEND-20260923-002**. Arquivo → `legados/`.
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
| F2.S50 | Inventário e contrato | [x] | 2026-09-23 08:00 | 2026-09-23 10:00 |
| F2.S50.P1 | Confirmar participantes e janela no código atual | [x] | 2026-09-23 08:00 | 2026-09-23 09:00 |
| F2.S50.P2 | Modelo (sala comum + par) sem migrar chats antigos | [x] | 2026-09-23 09:00 | 2026-09-23 10:00 |
| F2.S51 | Sala comum no Botão do Pânico | [x] | 2026-09-23 10:00 | 2026-09-23 16:00 |
| F2.S51.P1 | Persistência e API no evento | [x] | 2026-09-23 10:00 | 2026-09-23 12:00 |
| F2.S51.P2 | Botão no aplicativo (titular, contato, cuidador) | [x] | 2026-09-23 12:00 | 2026-09-23 14:30 |
| F2.S51.P3 | Botão no painel web (operador, evento ao vivo) | [x] | 2026-09-23 14:30 | 2026-09-23 16:00 |
| F2.S52 | Conversa entre duas pessoas | [x] | 2026-09-23 16:00 | 2026-09-24 12:00 |
| F2.S52.P1 | Abrir ou reabrir o par a partir da sala comum | [x] | 2026-09-23 16:00 | 2026-09-24 10:00 |
| F2.S52.P2 | Visibilidade só do par no aplicativo e no painel | [x] | 2026-09-24 10:00 | 2026-09-24 12:00 |
| F2.S53 | Espelho SAMU da sala comum | [x] | 2026-09-24 13:00 | 2026-09-24 18:00 |
| F2.S53.P1 | Ida e volta só do grupo, com flags atuais | [x] | 2026-09-24 13:00 | 2026-09-24 16:00 |
| F2.S53.P2 | Prova de que o par não entra em `AttendanceMessage` | [x] | 2026-09-24 16:00 | 2026-09-24 18:00 |
| F2.S54 | UAT da janela | [~] | 2026-09-25 08:00 | 2026-09-25 12:00 |
| F2.S54.P1 | Evento aberto, fechado, integração on e off | [~] | 2026-09-25 08:00 | 2026-09-25 12:00 |
| F2.S55 | Encerramento | [ ] | após F2.S54 | — |
| F2.S55.P1 | `git mv` para `legados/` com o anexo | [ ] | após F2.S54 | — |

---

## Fases

### F2.S50 — Inventário

- [x] **F2.S50** Contrato antes de tabela nova.
  Detalhe: `[anexos/F2_S51_sala_evento_socorro-22_09_26.md](./anexos/F2_S51_sala_evento_socorro-22_09_26.md)`
  - [x] **F2.S50.P1** Relê `findReceivedOne` (contato e cuidador) e o mapa ao vivo (operador). Registrar que o cuidador hoje só abre evento `HEALTH`.
    Critério: anexo com a lista de quem entra e quem fica de fora.
    Decisão: cuidador entra na sala de qualquer evento do titular; a ficha do evento continua só `HEALTH`.
    <!-- glpi: plan_start="2026-09-23 08:00" plan_end="2026-09-23 09:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **F2.S50.P2** Esboço Prisma: mensagem de grupo e mensagem de par, ambas com `panicEventId`. Sem reuso de `CaregiverDirectMessage`.
    Critério: campos e índices no anexo. Migration `20260923080000_panic_event_room` aplicada.
    <!-- glpi: plan_start="2026-09-23 09:00" plan_end="2026-09-23 10:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### F2.S51 — Sala comum

- [x] **F2.S51** Todos os participantes no mesmo fio enquanto o evento não está `CLOSED`.
  - [x] **F2.S51.P1** API autenticada: listar e enviar na sala comum; recusa escrita se `CLOSED`; recusa quem não está no snapshot.
    Critério: teste de titular, contato com conta, cuidador vinculado, operador e estranho (404/403).
    <!-- glpi: plan_start="2026-09-23 10:00" plan_end="2026-09-23 12:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **F2.S51.P2** Aplicativo: acesso a partir do evento recebido ou do próprio chamado. Atualização sem depender só de reabrir a tela.
    Critério: mensagem do titular aparece para o contato com o evento ainda `ACKNOWLEDGED`.
    <!-- glpi: plan_start="2026-09-23 12:00" plan_end="2026-09-23 14:30" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **F2.S51.P3** Painel: no evento ao vivo, o operador entra na mesma sala. Subir `version` e `panelBuild` do painel web nessa entrega.
    Critério: operador escreve e o aplicativo mostra o carimbo de operador.
    <!-- glpi: plan_start="2026-09-23 14:30" plan_end="2026-09-23 16:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### F2.S52 — Duas pessoas

- [x] **F2.S52** Conversa à parte, só entre dois participantes já da sala.
  - [x] **F2.S52.P1** Ação na sala comum: escolher a outra pessoa e abrir o par. Segundo pedido do mesmo par reabre o fio.
    Critério: um par por evento; texto não aparece na sala comum.
    <!-- glpi: plan_start="2026-09-23 16:00" plan_end="2026-09-24 10:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **F2.S52.P2** Terceiro participante, inclusive operador que não é do par, não lista essas mensagens.
    Critério: teste de isolamento.
    <!-- glpi: plan_start="2026-09-24 10:00" plan_end="2026-09-24 12:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### F2.S53 — Espelho SAMU

- [x] **F2.S53** Só a sala comum cruza para a ocorrência, e só com a integração ativa.
  Detalhe no espelho SAMU do mesmo arquivo.
  - [x] **F2.S53.P1** Com `features.chat` e `samuAttendanceId`, mensagem da sala comum segue a ponte já usada pelo chat CRU. Mensagem escrita no SAMU volta para a sala comum.
    Critério: ida e volta sem duplicar o histórico local quando a flag está off.
    <!-- glpi: plan_start="2026-09-24 13:00" plan_end="2026-09-24 16:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->
  - [x] **F2.S53.P2** Conversa entre duas pessoas não gera linha em `AttendanceMessage`.
    Critério: teste negativo em `panic-event-room.service.spec.ts` (par não chama o SAMU).
    <!-- glpi: plan_start="2026-09-24 16:00" plan_end="2026-09-24 18:00" real_start="2026-09-23 06:53" real_end="2026-09-23 07:02" -->

### F2.S54 — UAT

> **18/11/2026:** UAT sem retorno; residuos operacionais em **PEND-*** (ex. **PEND-20260923-002** mural). Roteiro absorvido por `INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md` / **PEND-20261118-004**. Encerrar linha por decisao PO **nao** fecha o mural SAMU.

- [x] **F2.S54** Homolog da janela — encerrado PO 18/11 (UAT sem retorno → inventario / **PEND-20261118-004**).
  - inicio_real: 2026-09-23 08:32
  - fim_real: 2026-11-18 09:13
  - [x] **F2.S54.P1** Casos OPEN/ACK/CLOSED etc. — encerrado PO 18/11; residuos em PEND (ex. **PEND-20260923-002**).
    - inicio_real: 2026-09-23 08:32
    - fim_real: 2026-11-18 09:13
    <!-- glpi: code="F2.S54.P1" plan_start="2026-11-10 07:30" plan_end="2026-11-10 11:30" real_start="2026-09-23 08:32" real_end="2026-11-18 09:13" -->
    Passo 1 (23/09 08:32): sala no painel abriu, `UAT F2.S54 operador` listada, campo aceita nova mensagem.
    Passo 2 (23/09 08:37): sala comum e conversa entre duas pessoas ficam ativas, selecionáveis e independentes no painel. As mensagens não aparecem nos APKs do titular e do contato.
    Passo 3 (23/09 08:56): com o chamado reconhecido, as frases entram na lista, o campo continua aceitando texto e cada linha identifica o dono. Ajustes de APK, layout, largura e carimbo do autor ficam em **PEND-20260923-001** (depois do UAT). O operador confirmou que o APK já foi gerado no WSL, instalado e está em execução.
    Passo 4 (23/09 09:00): ao finalizar o alerta, a sala fecha, a escrita é bloqueada e o histórico permanece legível. Os passos 1–4 correram num chamado ainda sem importação SAMU (sala só no Botão do Pânico).
    Passo 5 (23/09 09:24): a troca não sai do painel Safe Vida. No SAMU 192 os chamados não aparecem e o botão Importar como atendimento não foi encontrado (ele fica em Painel TV (Eventos), não em Eventos ao vivo). Pedir socorro SAMU no notebook pediu GPS de estação móvel: o login é rastreador da estação Bulança SAMU (MOBILE). Espelho e GPS em **PEND-20260923-002**. Rodapé IP/usuário/hora em **PEND-20260923-003**. Correção só depois do UAT.
    Passo 6 (23/09 09:38): novo socorro no APK exibiu erro de localização em segundo plano. O chamado `1ecec490-182b-4971-893f-3101a516036d` ficou `ACKNOWLEDGED` (09:34). A sala que o operador viu fechada é a do alerta anterior. Defeito do APK em **PEND-20260923-004**.
    Passo 6b (23/09 10:05): a lista ainda mostrava a linha das 09:01:58. O alerta saiu, o contato recebeu o pedido, e Eventos ao vivo só mostrou a linha depois de Ctrl+F5 e novo login. O APK repetiu o erro de GPS (**PEND-20260923-004**). Depois do login, Owner e Contact aparecem para mensagem privada e as frases permanecem ao alternar sala comum e conversas individuais. Um novo pedido passou a aparecer sem recarregar a página. Neste titular o único contato com conta é José; não há contato sem conta para excluir da sala. Fora do roteiro: fundo do quadro Detalhes do Usuário (**PEND-20260923-005**) e código do evento no padrão SAMU (**PEND-20260923-006**).
    23/09 12:22: a sala ficou fora do domínio do titular, do contato e do cuidador porque só aparece no histórico, e a fila só mostra solicitações já encerradas. O acesso é complicado. **PEND-20260923-001** passa a colocar, na aba 192, os quadros Central SAMU (192), Contatar Polícia (190) e Sala de Comunicação. **PEND-20260923-007** foi reunida nessa pendência.
    23/09 13:00: preferências da sala em **PEND-20260923-008** (uso pelo titular, inclusão e conversa privada por papel).
    23/09 15:02: código das pendências no painel `0.2.3` build 3 e no fonte do APK. F2.S54 segue `[~]` até o APK novo e o mural SAMU (**PEND-20260923-002**).
    23/09 16:53: UAT do VitaGuard 2.16 e do painel. Aba ainda "192"; lista da sala inclui pedido fechado; toque na linha não parece chat; campo encoberto pela barra do Android e pelo teclado; criar a sala não alarma os outros. No painel, status em inglês (`Evento OPEN`) e as duas salas (Botão do Pânico e SAMU) parecem a mesma. Registrado em **PEND-20260923-009** a **012**. F2.S54 segue `[~]`.
    24/09 06:45: código das pendências 009–012. Aba Chat, botão entrar/criar, campo acima do teclado, alarme ao abrir a sala, coluna com duas áreas. Painel `0.2.4` build 4. VitaGuard `2.17` vc58. **PEND-20260923-002** segue `[~]`.
    <!-- glpi: plan_start="2026-09-25 08:00" plan_end="2026-09-25 12:00" real_start="2026-09-23 08:32" -->

### F2.S55 — Encerramento

- [x] **F2.S55** `git mv` plano + anexo para `legados/` (18/11/2026).
  - inicio_real: 2026-11-18 09:13
  - fim_real: 2026-11-18 09:20

## Fora deste plano

- Chat direto do cuidador no dia a dia (permanece).
- Conversa privada com mesa ou viatura do SAMU (não há aba para isso; fica para depois de F2.S54 se o PO pedir).
- Implementação nesta sessão de 22/09: nenhuma.
