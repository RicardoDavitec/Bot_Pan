# SL1 — Sala do evento de socorro

> Plano: `../sala_mensagens_evento_socorro-22_09_26-15_06.md` · 22/09/2026

## Quem entra

Congelado na criação do `PanicEvent` (não acompanha exclusão de contato no meio do socorro):

| Papel | Condição |
| --- | --- |
| Titular | `PanicEvent.userId` |
| Contato | `EmergencyContact.contactUserId` preenchido e `leftAt` nulo |
| Cuidador | `CaregiverHealthUser` ativo daquele titular |
| Operador | `ADMIN` / `ADMIN_MASTER` com leitura de eventos, ao abrir a sala |

Contato sem usuário no aplicativo não entra.

Hoje `findReceivedOne` só deixa o cuidador ver evento `eventType = HEALTH`. SL0.P1 decide se a sala do cuidador abre também em evento `PANIC` do titular ao qual ele está vinculado. Até essa decisão, não alargar o acesso ao evento inteiro; só à sala, se o PO confirmar na manhã de 23/09.

## Mensagens

Duas tabelas novas no Botão do Pânico (nomes sugeridos, ajustar na migration):

- Grupo: `panicEventId`, `authorUserId`, `authorRole`, `body`, `createdAt`.
- Par: os mesmos campos mais `peerUserId` (o outro participante). Unicidade do fio: evento + par ordenado (menor id, maior id).

Texto 1–2000 caracteres. Listagem paginada por data. Sem anexo, sem apagar, sem confirmação de leitura nesta entrega.

Escrita recusada quando `status = CLOSED`. Leitura do histórico após o fechamento pode permanecer para auditoria; SL4 confirma com o PO.

## Onde aparece

- Aplicativo: no chamado do titular e no evento recebido pelo contato ou cuidador.
- Painel web: no evento ao vivo. Nesta entrega, incrementar `apps/web/package.json` `version` (patch) e `panelBuild`.

Atualização: SSE já usado pelo mapa, ou polling curto. Não copiar o chat do cuidador, que só recarrega ao focar a tela.

## SAMU

Somente mensagens de grupo, e somente se o chat da integração estiver ligado e `samuAttendanceId` existir. Reusar a ponte M2M atual. Não inserir mensagem de par em `AttendanceMessage`.
