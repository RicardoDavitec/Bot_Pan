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
