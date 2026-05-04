# Tentativa tecnica - 2026-05-04 - Mobile panic retornando Bad Request Exception

## Tentativa executada
- Fluxo testado no app mobile: login OK, acionamento do botao de panico, gravacao de audio por 30s e envio do evento.
- Coleta de evidencias no backend Docker (`bot_pan_backend`) para o horario do erro.
- Revisao do contrato entre mobile e backend no endpoint `POST /panic-events`.

## Falha ou resultado observado
- Backend registrou: `POST /panic-events -> 400 Bad Request Exception`.
- Causa raiz identificada: incompatibilidade de payload.
  - Mobile enviava `multipart/form-data` com campos `accuracy_m` e `captured_at`.
  - Backend valida `CreatePanicEventDto` em JSON com campos `accuracyM` e `capturedAt`.
- Efeito: evento de panico falhava apos a gravacao, exibindo erro para o usuario.

## Mudanca aplicada
- Backend:
  - `apps/backend/src/panic-events/panic-events.controller.ts` recebeu suporte a `multipart/form-data` com `FileInterceptor('audio')`.
  - `apps/backend/src/panic-events/dto/create-panic-event.dto.ts` passou a transformar campos numericos recebidos como string no multipart.
  - `apps/backend/src/panic-events/panic-events.service.ts` passou a persistir `audioUrl` gerada a partir do arquivo enviado.
  - `apps/backend/src/main.ts` passou a expor arquivos estaticos em `/uploads`.
  - `apps/backend/src/common/filters/http-exception.filter.ts` passou a preservar mensagens detalhadas de validacao.
- Mobile:
  - `apps/mobile/lib/api.ts` voltou a enviar `FormData`, agora com nomes compatíveis com o DTO (`accuracyM`, `capturedAt`, `audioDurationS`).
  - `apps/mobile/app/(tabs)/index.tsx` voltou a anexar o audio gravado no campo `audio`.
- Dependencia:
  - Adicionado `@types/multer` no workspace do backend para compilar o suporte a upload.
- Validacao executada:
  - `npm run build:backend` (OK)
  - `npx tsc -p apps/mobile/tsconfig.json --noEmit` (OK)
  - `POST /panic-events` local com multipart e arquivo de teste (OK)
  - `POST /panic-events` via HTTPS em `https://api-panico.franca.sp.gov.br` com `audioUrl` publica (OK)

## Proximo item do plano/checklist
- Gerar novo APK mobile com essa correcao e instalar no dispositivo.
- Repetir teste real no aparelho: login, gravacao de 30s, envio do panico e reproducao do audio salvo pela `audioUrl` retornada.

## Observacao operacional
- O backend agora aceita JSON e multipart no endpoint de panico.
- Em producao, a `audioUrl` e montada a partir de `X-Forwarded-Proto`/`Host`, resultando em URL HTTPS publica quando o trafego passa pelo proxy Nginx.

## Tentativa complementar - contatos sem notificacao

### Tentativa executada
- Correlacao dos horarios informados com logs do backend.
- Consulta direta nas tabelas `EmergencyContact`, `User` e `DeviceToken`.
- Smoke test dos endpoints que o app mobile chama apos o disparo.

### Falha ou resultado observado
- O evento de panico estava sendo criado corretamente (com `audioUrl`), mas a experiencia no app seguia "aparentemente igual" por causa de erros em endpoints secundarios.
- Erros confirmados em log:
  - `GET /panic-events/received -> 404 Evento de pânico não encontrado`
  - `GET /panic-events/:id/notification-status -> 404 Cannot GET ...`
- No banco, os contatos do usuario estavam sem vinculacao de conta (`contact_user_id` nulo) e sem `DeviceToken` registrado.

### Mudanca aplicada
- Backend:
  - `apps/backend/src/panic-events/panic-events.controller.ts`
    - adicionado `GET /panic-events/received`
    - adicionado `GET /panic-events/:id/notification-status`
  - `apps/backend/src/panic-events/panic-events.service.ts`
    - implementada busca de eventos recebidos por contatos vinculados
    - implementado status de notificacao por contato (incluindo `received/readAt`)
  - `apps/backend/src/device-tokens/device-tokens.controller.ts`
    - adicionado alias legado `POST /device-tokens/register` para compatibilidade com APKs antigos
- Validacao executada:
  - `npm run build:backend` (OK)
  - `GET /panic-events/received` retornando lista/array sem 404 (OK)
  - `GET /panic-events/:id/notification-status` retornando status por contato (OK)
  - `POST /device-tokens/register` retornando 201 (OK)

### Proximo item do plano/checklist
- Gerar APK atualizado e validar novamente no aparelho.
- Garantir que os contatos de emergencia usem contas do app e que cada contato aceite notificacoes para registrar `DeviceToken`.

## Tentativa complementar - rastreabilidade de notificacao e leitura

### Tentativa executada
- Implementado registro de status de notificacao mesmo quando nao existe token push.
- Implementado endpoint para marcar leitura por contato autenticado.

### Falha ou resultado observado
- Mesmo com `EmergencyContact` cadastrado, notificacao nao chegava porque:
  - contato sem vinculacao de usuario (`contact_user_id` nulo), ou
  - contato vinculado sem `DeviceToken` registrado.

### Mudanca aplicada
- Backend:
  - `apps/backend/src/panic-events/panic-events.service.ts`
    - passa a gravar `PanicNotificationLog` com falha explicita para:
      - `contact_not_linked_to_user`
      - `contact_user_without_device_token`
    - adicionado `markAsRead` para gravar/upsert em `PanicEventReadReceipt`.
  - `apps/backend/src/panic-events/panic-events.controller.ts`
    - adicionado `POST /panic-events/:id/read`.
- Mobile:
  - `apps/mobile/app/(tabs)/received/[id].tsx`
    - chama `markRead` ao abrir detalhe do alerta recebido.
  - `apps/mobile/lib/api.ts`
    - adicionado método `panicEvents.markRead`.

### Evidencia validada no ambiente
- Novo evento gerou entradas em `PanicNotificationLog`:
  - `contact_not_linked_to_user`
  - `contact_user_without_device_token`
- Rotas ativas no backend:
  - `GET /panic-events/received`
  - `GET /panic-events/:id/notification-status`
  - `POST /panic-events/:id/read`

### Proximo item do plano/checklist
- Publicar novo APK e testar com dois aparelhos/usuarios:
  - aparelho A aciona panico
  - aparelho B (contato vinculado + notificacao permitida) abre alerta e marca leitura
- Confirmar no banco:
  - `PanicNotificationLog` com sucesso/erro por token
  - `PanicEventReadReceipt` com `read_at` preenchido
