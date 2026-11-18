# F2.S51 — Sala do evento de socorro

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

Decisão 23/09: o cuidador entra na sala de qualquer evento do titular vinculado (`CaregiverHealthUser` ativo). A ficha completa do evento (`findReceivedOne`) continua só para `HEALTH`. O cuidador abre a sala pela lista «Salas de socorro», que não devolve áudio nem mapa.

## Mensagens

Duas tabelas novas no Botão do Pânico (nomes sugeridos, ajustar na migration):

- Grupo: `panicEventId`, `authorUserId`, `authorRole`, `body`, `createdAt`.
- Par: os mesmos campos mais `peerUserId` (o outro participante). Unicidade do fio: evento + par ordenado (menor id, maior id).

Texto 1–2000 caracteres. Listagem paginada por data. Sem anexo, sem apagar, sem confirmação de leitura nesta entrega.

Escrita recusada quando `status = CLOSED`. Leitura do histórico após o fechamento pode permanecer para auditoria; F2.S54 confirma com o PO.

## Onde aparece

- Aplicativo: no chamado do titular e no evento recebido pelo contato ou cuidador.
- Painel web: no evento ao vivo. Nesta entrega, incrementar `apps/web/package.json` `version` (patch) e `panelBuild`.

Atualização: SSE já usado pelo mapa, ou polling curto. Não copiar o chat do cuidador, que só recarrega ao focar a tela.

## SAMU

Somente mensagens de grupo, e somente se o chat da integração estiver ligado e `samuAttendanceId` existir. Reusar a ponte M2M atual. Não inserir mensagem de par em `AttendanceMessage`.
