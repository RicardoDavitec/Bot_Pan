# Sessão 2026-09-23 — Sala de mensagens do evento de socorro

> Encerrada: 23/09/2026 07:50 · Branch: `main`

## Sumário executivo

Sala comum do `PanicEvent` e conversa entre duas pessoas já participantes, no aplicativo e no painel (versão `0.2.2`, build 2). Espelho SAMU só da sala comum, quando o chat da integração está ligado e há `samuAttendanceId`. Migration aplicada no Postgres do compose. Backend e frontend recriados. SL4 (UAT) e SL5 (arquivo) continuam abertos.

## Commits (hoje)

| Hash | Item |
| --- | --- |
| *(este)* | Sala do socorro SL0–SL3 |

## Entregue

- Tabelas `PanicEventParticipant` e `PanicEventRoomMessage`.
- API `/panic-events/rooms`, `/panic-events/:id/room` e `/panic-events/:id/room/pair`.
- Aplicativo: sala no chamado, no alerta recebido e lista do cuidador.
- Painel: botão Sala do socorro nos eventos ao vivo.
- Teste: par não chama o SAMU; estranho recebe 404; evento `CLOSED` não aceita escrita.

## Problemas

| Sintoma | Causa / correção |
| --- | --- |
| `apps/mobile/android/` sujo | Prebuild local do APK. Ficou de fora do commit. |

## Decisões

- Cuidador entra na sala de qualquer evento do titular vinculado. A ficha completa do evento continua só para `HEALTH`.
- Conversa entre duas pessoas não vai para `AttendanceMessage`.

## Próximas ações

- SL4: UAT com evento aberto, reconhecido, encerrado, integração on e off.
- Novo APK para a sala aparecer no VitaGuard.
