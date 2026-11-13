# Arquitetura do Bot_Pan

Atualizado em 15/10/2026 (S4.P2, auditoria corretiva).

Este documento descreve a arquitetura como ela está no código. Cada afirmação foi conferida em
`apps/backend/src`, `apps/backend/prisma/schema.prisma`, `apps/web/src`, `apps/mobile`,
`docker-compose.yml`, `Dockerfile.*`, `docker/frontend/nginx.conf` e `scripts/deploy-*.sh`. Quando algo
existe só no esquema de dados ou só como intenção, isso aparece em "Lacunas conhecidas".

## Visão geral

O Bot_Pan é um monorepo com três aplicações. O aplicativo Android (Expo/React Native, pacote
`br.gov.sp.franca.vitaguard`) permite que o titular dispare um alerta de pânico (PANIC) ou de saúde
(HEALTH), com localização, rastro de GPS e 30 segundos de áudio. O backend NestJS 10 com Prisma 6 sobre
PostgreSQL 15 persiste o evento, notifica os contatos de confiança por push (Expo/FCM) e SMS (Twilio),
escalona por SLA (alarme ao operador, voz opcional e orientação 190/192) e publica o evento ao vivo para o
painel web (Vite/React) por SSE. Em volta do alerta existem salas de conversa por evento, o modo
cuidador, o rastreamento de estações e unidades móveis, a distribuição de versões do aplicativo e a
integração com o SAMU Operacional, feita por flags de capacidade e tokens de serviço M2M
(`client_credentials`) nos dois sentidos, e não por webhook genérico. O SIGS (cadastro da saúde em SQL
Server) nunca é acessado diretamente: toda consulta passa pela API do SAMU.

## Diagrama de componentes

```mermaid
flowchart LR
    subgraph Cliente
        APK["APK Android<br/>Expo / React Native"]
        WEB["Painel web e portal<br/>Vite / React"]
    end

    subgraph Servidor["Servidor 172.21.31.167 (docker compose)"]
        NGINX["bot_pan_frontend<br/>nginx :3691<br/>estatico + proxy /api"]
        API["bot_pan_backend<br/>NestJS :3690"]
        PG[("bot_pan_postgres<br/>PostgreSQL 15")]
        VOL[("volumes backend_uploads<br/>e backend_releases")]
    end

    subgraph SAMUNET["rede samu_operacional_net_prod"]
        SAMU["SAMU Operacional API"]
        OSRM["OSRM (snap de rota)"]
    end

    SIGS[("SIGS<br/>SQL Server da Saude")]
    EXPO["Expo Push API<br/>-> FCM"]
    TWILIO["Twilio<br/>SMS e Voz"]

    APK -- "HTTPS JWT" --> API
    WEB --> NGINX
    NGINX -- "/api e SSE" --> API
    API --> PG
    API --> VOL
    API -- "push e receipts" --> EXPO
    EXPO --> APK
    API -- "SMS / chamada" --> TWILIO
    TWILIO -- "TwiML webhook" --> API
    API -- "M2M client_credentials<br/>capabilities, SOS, chat, SIGS" --> SAMU
    SAMU -- "M2M token de servico<br/>events:read, stations:read, events:ack" --> API
    SAMU --> SIGS
    API -- "match / nearest / route" --> OSRM
```

## Domínios do backend

Há **19 pastas** em `apps/backend/src`: **16 domínios funcionais** e **3 pastas de suporte
transversal** (`prisma`, `common`, `config`). Existem 15 módulos Nest (`*.module.ts`, sem contar o
`AppModule`); os domínios `admin` e `health` não têm módulo próprio e são registrados diretamente no
`AppModule` (controllers `ConfigController` e `HealthController`).

| Domínio | Responsabilidade | Módulo/pasta | Models principais |
| --- | --- | --- | --- |
| Configuração administrativa | Lê e grava parâmetros operacionais (SLAs de escalonamento, voz, GPS, geofence, snap) e escopo de operador por ramo | `admin/` (no `AppModule`) | arquivo `config/app-settings.json` (não usa tabela) |
| Distribuição do app | Upload, publicação e download de APK/AAB/IPA, versão mínima, público-alvo por papel | `app-releases/` | `AppRelease`, `AppReleaseDownload` |
| Auditoria | Registro de ações com origem da requisição | `audit/` | `AuditLog` |
| Autenticação | Login, cadastro, refresh, troca e recuperação de senha, login por dispositivo, token M2M, importação de cadastro SIGS | `auth/` | `User`, `RefreshToken`, `VerificationCode`, `ServiceClient` |
| Cuidadores | Modo cuidador: vínculo com usuários de saúde, agenda, pedidos de contratação, mensagens diretas | `caregivers/` | `CaregiverProfile`, `CaregiverHealthUser`, `CaregiverScheduleSlot`, `CaregiverHireRequest`, `CaregiverDirectMessage` |
| Contatos de confiança | Vínculo titular-contato, convites, busca local e no SIGS | `contacts/` | `EmergencyContact`, `ContactInvite`, `ContactSearchLog` |
| Dispositivos | Sincronização de configuração e permissões do aparelho | `devices/` | `Device` |
| Tokens de push | Registro de tokens Expo por usuário e aparelho | `device-tokens/` | `DeviceToken` |
| Saúde da API | `GET /health` com banco, SMS, snap e integração SAMU | `health/` (no `AppModule`) | nenhum |
| Integração SAMU | Capacidades, SOS, chat CRU, proxy SIGS, importação de cadastro | `integrations/samu/` | campos `samu*` em `PanicEvent`, `sigs*` em `User` |
| Notificações | Push Expo, SMS e voz Twilio, workers de escalonamento, lembrete e recibos | `notifications/` | `PanicNotificationLog`, `PanicEscalationLog` |
| Eventos de pânico | Evento, rastro, áudio, reconhecimento, salas, barramento ao vivo | `panic-events/` | `PanicEvent`, `PanicCodeCounter`, `LiveEventOutbox`, `PanicEventParticipant`, `PanicEventRoomMessage`, `PanicEventReadReceipt`, `PanicEventAcknowledge` |
| Privacidade | Versão do consentimento e expurgo de logs de busca | `privacy/` | campos `consent*` em `User`, `ContactSearchLog` |
| Snap de rota | Ajuste do GPS das unidades à malha viária via OSRM, com cache e disjuntor | `snap/` | grava em `StationPosition.snapSource` e `roadPath` |
| Estações | Estações fixas e unidades móveis, posições, máquina de estados, geofence, viagens e paradas | `stations/` | `Station`, `StationPosition`, `StationGeofenceEvent`, `StationTrip`, `StationServiceStop` |
| Usuários | Gestão de usuários pelo operador, aprovação e status da conta | `users/` | `User` |
| Prisma (suporte) | `PrismaService` global | `prisma/` | todos |
| Comum (suporte) | Filtro de exceções, request-id, contexto da requisição, telefone, escopo geográfico, cache TTL | `common/` | nenhum |
| Flags (suporte) | `CAREGIVER_MODE_ENABLED` e `CHAT_INTEGRATED_UI` | `config/` | nenhum |

### Configuração administrativa (`admin/`)

`GET/PUT /admin/config` (OPERADOR e ADMIN_MASTER) lê e grava as configurações na tabela `app_setting`
(S4.P10: uma linha por chave, com `updated_at` e `updated_by_id`; cada alteração audita
`app_settings_updated` com valor anterior e novo; `GET /admin/config/history` mostra a última alteração de
cada chave). `ConfigAdminService` é único (`AdminConfigModule` global), serve `read()` de um cache e relê o
banco a cada `APP_SETTINGS_REFRESH_MS` (padrão 30 s) para as demais réplicas; banco vazio ou chave nova é
semeado com o antigo `app-settings.json` ou com os padrões. As preferências de alarme de cada operador ficam
em `user_panel_preference` (`GET/PUT /admin/config/me`). Os SLAs de escalonamento
(`panicEscalationSlaSeconds`, `healthEscalationSlaSeconds`), a escalada por voz, a janela de inatividade do
encerramento pela central (`operatorCloseInactivityMinutes`) e os parâmetros de rastreamento de GPS vêm
dessas configurações. `admin-scope.ts` define o ramo do operador (PANIC,
HEALTH ou BOTH) e quem ele pode gerenciar. O Snap to Roads do Google é forçado a desligado se
`GOOGLE_ROADS_API_ENABLED` não for `true`, por custo.

### Distribuição do app (`app-releases/`)

Artefatos ficam em `releases/` (volume `backend_releases`), com limite de 512 MB por arquivo e hash
SHA-256. O painel publica pelo `/admin/app-releases` (OPERADOR e ADMIN_MASTER; exclusão só ADMIN_MASTER),
e a esteira de CI envia por `POST /admin/app-releases/ci` com o cabeçalho `x-release-token`
(`RELEASE_UPLOAD_TOKEN`). AAB exige `ANDROID` + `GOOGLE_PLAY` e IPA exige `IOS` + `APP_STORE`.
`audienceRoles` vazio libera para todos os perfis; `audienceContacts` estende a quem é contato. O app
consulta `GET /app-releases/latest` para atualização, e cada download é gravado em `AppReleaseDownload`
com canal (`PORTAL`, `ADMIN`, `APP_UPDATE`), IP e user agent. Detalhe em
[MODULO_APP_RELEASES.md](backend/MODULO_APP_RELEASES.md).

### Auditoria (`audit/`)

`AuditService` grava `AuditLog` com `ip`, `userAgent` e `requestId` lidos do contexto assíncrono da
requisição. Em workers esses campos ficam nulos. Ações relevantes incluem criação de evento, desvio de
relógio, escuta e expurgo de áudio (`panic_audio_listened`, `panic_audio_purged`).

### Autenticação (`auth/`)

JWT com validade de 2 h e refresh token com hash em banco. Há login por dispositivo
(`/auth/device-signin`), com o hash do token guardado em `Device.signinTokenHash` e o token bruto só no
SecureStore do aparelho. A recuperação de senha e a reativação de conta usam `VerificationCode` enviado
por SMS. `POST /auth/service/token` emite tokens M2M para `ServiceClient`, cujos segredos são criados por
`ServiceClientsBootstrap` a partir de variáveis `SERVICE_CLIENT_SAMU_OPERACIONAL_*`. O cadastro pode
importar dados do SIGS (`POST /auth/me/sigs-cadastro`). Papéis: `TITULAR`, `CONTATO`, `CUIDADOR`,
`OPERADOR`, `ADMIN_MASTER`; o campo `service` (PANIC, HEALTH, BOTH) delimita o produto do titular e do
operador.

### Cuidadores (`caregivers/`)

Ativado por `CAREGIVER_MODE_ENABLED` (padrão ligado). O cuidador (`CUIDADOR`) mantém um
`CaregiverProfile`, vincula-se a usuários de saúde (`CaregiverHealthUser`) e publica sua agenda por dia e
período (`CaregiverScheduleSlot`, manhã, tarde e noite, com suporte a virada de dia). Titulares e contatos
buscam cuidadores disponíveis (`caregiver-marketplace.service.ts`) e enviam pedidos de contratação
(`CaregiverHireRequest`, PENDING, ACCEPTED ou REJECTED), que o cuidador aceita ou recusa. As regras de
agenda exigem um intervalo de deslocamento entre atendimentos (`transit-gap`). Há mensagens diretas
titular-cuidador (`CaregiverDirectMessage`). O operador faz o CRUD de cuidadores no painel. Cuidadores
ativos também entram nas salas dos eventos dos titulares que atendem. Regras de negócio em
[MODO_CUIDADOR_REGRAS_NEGOCIO.md](backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md).

### Contatos de confiança (`contacts/`)

`EmergencyContact` é um vínculo N:N entre titular e outro usuário, com estado PENDENTE, ATIVO ou
ENCERRADO e registro de quem encerrou. Quem ainda não tem conta recebe um `ContactInvite` com código. A
busca de contatos consulta a base local e, opcionalmente, o SIGS via SAMU, com orçamento de 2,5 s,
disjuntor e CPF mascarado no resultado. Cada busca gera `ContactSearchLog`. O operador pode gerenciar os
contatos de um titular (`/contacts/for-user/:userId`). `voiceAlertOptIn` marca quem aceita ligação.

### Dispositivos e tokens de push (`devices/`, `device-tokens/`)

`POST /devices/sync` grava a configuração do aparelho (camuflagem, modo pânico ou saúde, perfil de risco,
permissões de áudio e localização, versão do app). `device-tokens` registra o token Expo de cada
aparelho; é o destino do push de emergência.

### Saúde da API (`health/`)

`GET /health` executa `SELECT 1` e informa estado do SMS, do snap (OSRM, cache, disjuntor) e da
integração SAMU (`on`/`off`). É o healthcheck dos contêineres.

### Integração SAMU e SIGS (`integrations/samu/`)

A integração é governada pelo contrato de capacidades `GET /integrations/bot-pan/capabilities` do SAMU,
com cache de no máximo 60 s do último payload válido. Sem resposta válida, tudo fica desligado
(fail-closed): `integrationEnabled`, modos `panic` e `health` (cada um com `enabled` e
`tarmDirectAttend`) e `features` (`sos`, `chat`, `call192`).

- **Saída do Bot_Pan para o SAMU:** `SamuApiClient` autentica por `client_credentials`
  (`SAMU_CLIENT_ID`, `SAMU_CLIENT_SECRET`), guarda o token em cache e chama SOS
  (`/integrations/bot-pan/sos`), chat CRU (`/integrations/bot-pan/chat`) e o proxy SIGS.
- **Entrada do SAMU no Bot_Pan:** o SAMU usa um token de serviço com escopos `events:read` (SSE e
  listagem de eventos), `stations:read` (mapa de estações) e `events:ack`
  (`PATCH /panic-events/:id/samu-import`, que grava `samuStatus=IMPORTED`, `samuProtocol` e
  `samuAttendanceId`).
- **SIGS:** `samu-sigs-proxy.service.ts` repassa busca de pacientes, tipos de busca e perfil por
  matrícula (timeout padrão de 20 s, OPERADOR e ADMIN_MASTER). `sigs-cadastro-import.service.ts`
  preenche nome, CPF, telefone e endereço do usuário a partir do perfil SIGS e grava `sigsMatricula` e
  `sigsCadastroImportedAt`.
- **Ligação 192:** sempre por discagem telefônica (`tel:`), nunca por Twilio.

### Notificações (`notifications/`)

- `EmergencyExpoPushService` envia push pela API Expo (canal Android `emergency-alerts-v3`), que
  entrega via FCM.
- `SmsNotificationService` envia SMS pelo celular com chip (padrão, URL no painel) e usa a Twilio como alternativa (`SMS_ENABLED` e credenciais), quando o painel pede ou enquanto a URL do celular ainda está vazia. Elementos e implantação: [ARQ-002](arq_002_canal_sms_chip_algar.md). Instalação do APK e uso no painel: [OPS-001](../04_operacao/ops_001_sms_chip_algar.md).
- `VoiceNotificationService` e `VoiceWebhookController` (`POST /notifications/voice/twiml`) fazem a
  chamada de voz em PT-BR pelo Twilio Voice.
- `PanicEscalationWorkerService` varre a cada 15 s (`PANIC_ESCALATION_POLL_MS`, mínimo 5 s). A política
  pura em `escalation-policy.ts` define a escada: sem "Estou indo" de contato até o SLA de contato
  (padrão 90 s para PANIC e 180 s para HEALTH), estágio `OPERATOR_ALARM` (SMS aos contatos e alarme
  aos operadores ativos do ramo); sem reconhecimento humano até `SLA_OPERATOR_ACK_S` (padrão 180 s),
  estágio `EMERGENCY_NUMBER` (orientar 190 para PANIC e 192 para HEALTH). Eventos com mais de
  `ESCALATION_MAX_AGE_S` (padrão 1 h) não escalam. Falhas usam backoff exponencial até 5 tentativas. A
  voz é um estágio opcional após `panicVoiceDelaySeconds` (padrão 120 s). Tudo é registrado em
  `PanicEscalationLog`.
- `PanicPushReminderWorkerService` reenvia push de eventos ainda abertos (varredura de 15 s).
- `ExpoReceiptsWorkerService` consulta os recibos Expo a cada 30 s e atualiza `PanicNotificationLog`.
- `AccountApprovalNoticeService` e `UserMessageService` avisam aprovação de conta e mensagens ao usuário.

### Eventos de pânico (`panic-events/`)

- **Criação** (`POST /panic-events`): o titular ativo dispara o próprio alerta; o cuidador vinculado
  dispara em nome do titular com `onBehalfOfUserId` (RN-006). O evento pertence ao titular e grava quem
  apertou em `triggeredByUserId`/`triggeredByRole`. O tipo final (PANIC ou HEALTH) é limitado pelo
  `service` do titular. O horário do aparelho nunca recusa o alerta: `clock-skew.util.ts`
  limita ao horário do servidor, guarda o valor original (`capturedAtDeviceRaw`), mede o desvio
  (`clockSkewS`) e audita acima de `CLOCK_SKEW_TOLERANCE_S` (padrão 60 s).
- **Código público:** `publicCode` no formato `AAMMDD` + sequência de 4 dígitos + dígito verificador,
  com sequência atômica em `PanicCodeCounter`; se a sequência falhar, usa código de contingência
  `AAMMDDX????` e o alerta não se perde.
- **Origem e posição corrente:** os campos `trigger*` guardam a origem do acionamento e nunca mudam; os
  campos de topo e `locationTrail` acompanham o rastro enviado por `POST /panic-events/:id/sub-event`.
- **Áudio:** enviado depois da criação por `POST /panic-events/:id/audio` (multipart; `PATCH` mantido
  para APKs antigos), com fila persistente no app quando falta rede. Gravado em `PANIC_AUDIO_DIR` (no compose, `/app/uploads/panic-audio` no volume
  `backend_uploads`), com validação por assinatura do arquivo. Só é servido por
  `GET /panic-events/:id/audio`, autenticado, para staff ativo ou contato com vínculo ATIVO; sem vínculo a
  resposta é 404. Cada escuta é auditada. `AudioRetentionWorkerService` apaga arquivos de eventos mais
  antigos que `AUDIO_RETENTION_DAYS` (padrão 365 dias) e audita o expurgo.
- **Encerramento pela central (RN-042):** o operador registra tentativas de contato com o grupo
  (`panic_event_contact_attempt`) e encerra por contato efetivo, tentativa frustrada ou inatividade
  (`OperatorCloseService`); o grupo recebe SMS e e-mail e o evento guarda `closed_by_id`, `close_reason` e
  `close_note`.
- **Reconhecimento:** leitura (`PanicEventReadReceipt`), "Estou indo" do contato
  (`PanicEventAcknowledge`, com tempo de resposta) e reconhecimento do operador. Visualizar não altera o
  status. O eixo SAMU (`samuStatus`) é separado do status do atendimento.
- **Painel ao vivo:** `LiveEventBusService` publica cada mudança na tabela `live_event_outbox`
  (`LiveEventOutbox`); o `id` sequencial é o `Last-Event-ID`. A publicação local é imediata, as demais
  réplicas leem por polling (padrão 1 s) e a retenção é de 600 s. `GET /panic-events/stream` (SSE,
  OPERADOR, ADMIN_MASTER ou escopo `events:read`) aceita o cabeçalho `Last-Event-ID` ou o parâmetro
  `lastEventId` para reenviar o que se perdeu na reconexão.

#### Salas de evento

Cada evento ganha uma sala (`PanicEventRoomService.seed`) com participantes em `PanicEventParticipant`:
o titular, os contatos ATIVOS e os cuidadores vinculados, respeitando as preferências do usuário
(`roomToolEnabled`, `roomJoinEnabled`, `roomPrivateEnabled`). O operador entra ao abrir a sala
(`POST /panic-events/:id/room/open`). Mensagens ficam em `PanicEventRoomMessage` em dois canais: `GROUP`
(sala inteira) e `PAIR` (conversa privada entre dois participantes, com par ordenado). A sala só aceita
escrita enquanto o evento está OPEN, ACKNOWLEDGED ou IN_PROGRESS; a importação pelo SAMU não fecha a
sala. Com o chat CRU ligado nas capacidades, as mensagens do canal `GROUP` são espelhadas com o SAMU nos
dois sentidos, deduplicadas por `samuMessageId`. Mensagens têm no máximo 2.000 caracteres.

### Privacidade (`privacy/`)

`consent.ts` define a versão vigente dos termos (`CONSENT_VERSION`, padrão `2026-10`) e grava
`consentVersion`, `consentAt` e `consentIp` no cadastro quando o cliente declara o aceite.
`DataRetentionWorkerService` apaga `ContactSearchLog` mais antigo que `SEARCH_LOG_RETENTION_DAYS`
(padrão 90 dias), verificando a cada 6 h.

### Snap de rota (`snap/`)

O módulo `snap` não trata de fotos: ele ajusta posições de GPS das estações móveis à malha viária. Usa
OSRM (`match` sobre a janela recente de GPS cru, ou `nearest` + `route`), descarta desvios excessivos,
grava a geometria em `StationPosition.roadPath` e a origem em `snapSource`. Tem disjuntor
(`CIRCUIT_FAIL_MAX`, `CIRCUIT_RESET_TIMEOUT`), timeout curto (`OSRM_TIMEOUT_MS`, padrão 500 ms) e cache
em memória ou Redis (`SNAP_CACHE`). `SNAP_BACKEND=raw` (padrão do compose) desliga o OSRM.
`PlantaoAlertService` emite alertas de plantão em log JSON e webhook opcional, sem dados pessoais.

### Estações (`stations/`)

`Station` representa uma estação fixa (`FIXED`) ou unidade móvel (`MOBILE`). O rastreador da unidade é
um usuário (`trackerUserId`) que envia posições pelo app (`/stations/me/position` e
`/stations/me/positions/batch`). `StationGpsMetricsService` aplica a máquina de estados
`IN_GARAGE`, `OUTBOUND`, `AT_OPERATIONAL_BASE`, `ON_MISSION` e `RETURNING` com geofences circulares na
garagem e na base operacional (raio configurável). Cada transição gera `StationGeofenceEvent`; saída da
garagem abre `StationTrip`, retorno fecha a viagem com distância e duração; paradas longas viram
`StationServiceStop`. O mapa usa `GET /stations/map` (staff ou escopo `stations:read`) e o SSE
`/stations/stream`. `GoogleRoadsService` é opt-in por custo. O modelo também prevê dados da guarnição
(motorista, médico, enfermeiro, oficial, parceiro), do veículo e de rastreador AVL, mas esses campos ainda
não são expostos pela API (ver lacunas).

### Usuários (`users/`)

Rotas de `/users` exclusivas de OPERADOR e ADMIN_MASTER: CRUD, busca, fila de pendentes, troca forçada
de senha e mudança de `accountStatus`. A conta nasce `PENDING` e só fica `ACTIVE` por cadastro assistido
de staff ou aprovação (`approvedById`, `approvedAt`); `REJECTED` e `INACTIVE` completam o ciclo.

## Fluxo do alerta

```mermaid
flowchart TD
    A["APK: titular aciona<br/>contagem de 3 s"] --> B["POST /panic-events<br/>lat, lon, precisao, capturedAt"]
    B --> C{"Titular ativo?"}
    C -- "nao" --> C1["403: orientar 190/192"]
    C -- "sim" --> D["clock-skew: limita, mede e audita"]
    D --> E["Grava PanicEvent<br/>publicCode AAMMDD+seq+DV<br/>trigger* imutavel"]
    E --> F["AuditLog panic_event_created"]
    E --> G["Notificacao imediata best-effort<br/>push Expo/FCM + SMS Twilio<br/>PanicNotificationLog"]
    E --> H["LiveEventOutbox<br/>SSE /panic-events/stream"]
    E --> I["Sala do evento<br/>titular, contatos, cuidadores"]
    A2["APK: grava 30 s de audio (fila se offline)"] --> J["POST /panic-events/:id/audio"]
    A3["APK: rastro GPS em segundo plano<br/>fila offline"] --> K["POST /panic-events/:id/sub-event"]
    K --> H
    G --> L["Worker de escalonamento (15 s)"]
    L -- "sem Estou indo no SLA" --> M["OPERATOR_ALARM<br/>SMS aos contatos + alarme ao operador"]
    L -- "voz habilitada" --> M2["Ligacao Twilio Voice"]
    L -- "sem reconhecimento" --> N["EMERGENCY_NUMBER<br/>orientar 190 ou 192"]
    H --> O["Painel web: mapa e lista ao vivo<br/>Last-Event-ID + reconciliacao 30 s"]
    O --> P["Operador reconhece e abre a sala"]
    P --> I
    I <-->|"chat CRU se habilitado"| Q["SAMU Operacional"]
    Q -- "token M2M events:read" --> H
    Q -- "PATCH /:id/samu-import (events:ack)" --> R["samuStatus=IMPORTED<br/>samuProtocol, samuAttendanceId"]
    A --> S["Titular encerra no APK<br/>PATCH /:id/close"]
```

O primeiro envio do alerta segue sem o áudio para não atrasar o socorro; o arquivo é enviado depois que a
gravação de 30 s termina. Uma falha de push ou SMS não invalida a criação do evento.

## Segurança

- **Autenticação:** `JwtAuthGuard` (Passport JWT) aceita o token no cabeçalho `Authorization` ou no
  parâmetro `token`, necessário para o `EventSource` do SSE. Conta de pessoa fora de `ACTIVE` recebe 403
  em qualquer rota. Com troca de senha pendente, só a troca, o logout e `/auth/me` ficam liberados
  (`PASSWORD_CHANGE_REQUIRED`).
- **Autorização:** `RolesGuard` com `@Roles(...)` para pessoas e `@Scopes(...)` para tokens de serviço
  M2M. Um token de serviço só passa em rota que declara escopo, e precisa ter um dos escopos exigidos.
- **Limite de requisições:** `ThrottlerModule` global no `AppModule` (60 requisições por minuto) com
  `ThrottlerGuard` como `APP_GUARD`, e limites menores em `/auth` (login 6/min, início de recuperação
  5/min, conclusão 10/min, token de serviço 30/min, cadastro 3/min).
- **Proxy e cabeçalhos:** `trust proxy` igual a 1 (o nginx do frontend é o único salto, então `req.ip`
  vem do `X-Forwarded-For`), `helmet` sem CSP, CORS por lista (`CORS_ORIGINS`). O nginx adiciona
  `X-Frame-Options DENY`, `nosniff`, `Referrer-Policy` e `Permissions-Policy`.
- **Validação:** `ValidationPipe` global com `whitelist`, `forbidNonWhitelisted` e `transform`.
- **Rastreabilidade:** `requestIdMiddleware` aceita `x-request-id` (até 100 caracteres) ou gera um UUID
  e abre um `AsyncLocalStorage` (`common/request-context.ts`) com IP, user agent e request-id;
  `auditOrigin()` injeta esses campos em `AuditLog`. `AllExceptionsFilter` padroniza as respostas de erro.
- **Arquivos sensíveis:** o backend não serve estáticos de upload; áudio só pela rota autenticada.
- **Documentação da API:** Swagger em `/docs`, desligável por `ENABLE_SWAGGER=false`.

## Dados e retenção (LGPD)

| Dado | Onde | Retenção ou controle |
| --- | --- | --- |
| Áudio do acionamento | `PANIC_AUDIO_DIR` no volume `backend_uploads` | Expurgo após `AUDIO_RETENTION_DAYS` (padrão 365), auditado |
| Logs de busca de contato (nome, CPF) | `ContactSearchLog` | Expurgo após `SEARCH_LOG_RETENTION_DAYS` (padrão 90) |
| Barramento ao vivo | `live_event_outbox` | Purga após `LIVE_BUS_RETENTION_S` (padrão 600 s) |
| Consentimento | `User.consentVersion`, `consentAt`, `consentIp` | Gravado no aceite da versão vigente |
| Resultado SIGS na busca de contato | resposta da API | Só nome e CPF mascarado (`***.***.***-XX`) |
| Origem das ações | `AuditLog.ip`, `userAgent`, `requestId` | Sem expurgo automático |

Os campos `User.dataRetentionUntil` e `User.anonymizedAt` existem no esquema, mas nenhum código os usa
ainda (ver lacunas).

## Web (`apps/web`)

SPA Vite/React servida pelo nginx do contêiner `bot_pan_frontend`, que também faz proxy de `/api` para o
backend, com rotas dedicadas sem buffer para os dois SSE.

- **Público:** login, cadastro, troca de senha, status da conta, termos e políticas.
- **Admin** (`/admin`, OPERADOR e ADMIN_MASTER):
  - página inicial com o mapa de eventos ao vivo e estações (`events-map-page.tsx`), com SSE de eventos e
    de estações e reconciliação a cada 30 s;
  - painel de eventos ao vivo (`admin-events-page.tsx`), também com `Last-Event-ID` e reconciliação de
    30 s, e alarme sonoro do operador (`admin/use-live-event-alarm.ts`);
  - dashboard, usuários, usuários pendentes, acessos, contatos, cuidadores, estações, chat SAMU,
    relatórios, distribuição de versões (`admin-distribution-page.tsx`), configuração e sobre.
- **Portal** (`/portal`, por capacidade): página inicial, download do app e documentos.

## Mobile (`apps/mobile`)

App Expo Router com três áreas: `(tabs)` do titular e contato (pânico, contatos, recebidos, histórico,
SAMU, suporte, perfil), `(caregiver)` do cuidador e `(station-tracker)` do rastreador de unidade.

- **Fluxo de emergência:** botão principal com contagem de 3 s, localização, envio do evento, gravação de
  30 s enviada depois, e rastro de GPS em segundo plano (`lib/panic-tracking`). Modo camuflagem altera
  nome e textos.
- **Background e notificações nativas:** `register-panic-background.ts` registra cedo o canal de
  emergência e a task headless de notificação para funcionar com o app morto. No Android,
  `PanicNotificationPresenter.kt` e `PanicFullScreenIntent.kt` (plugin `with-panic-lockscreen-fsi.js`)
  apresentam o alerta recebido em tela cheia sobre a tela de bloqueio.
- **Fila offline:** sub-eventos do rastro (`lib/panic-tracking/offline-queue.ts`) e posições de estação
  (`lib/station-tracking/offline-queue.ts`) ficam em AsyncStorage e são drenados quando a rede volta.
- **Proteção OEM:** a tela `device-protection.tsx` com `lib/oem-protection.ts` e `lib/oem-profiles.ts`
  guia o usuário pelos ajustes de economia de bateria e inicialização automática de cada fabricante, com
  teste de alarme em segundo plano.
- **Rastreador de estação:** bolha flutuante e wake lock nativos (`TrackerBubble*`,
  `StationTrackingWakeLock.kt`).
- **Atualização:** `AppUpdateModal` consulta `/app-releases/latest`.

## Deploy

- **Servidor:** `172.21.31.167`, `docker compose` a partir do clone do repositório. Esta estação não sobe
  contêineres.
- **Serviços** (`docker-compose.yml`): `db` (PostgreSQL 15, porta 5532 no host), `backend` (porta 3690,
  healthcheck em `/health`) e `frontend` (nginx, porta 3691). O TLS fica com a infraestrutura externa
  (`panico.franca.sp.gov.br` e `api-panico.franca.sp.gov.br`).
- **Volumes:** `postgres_data`, `backend_uploads` (inclui `panic-audio`, sobrevive a rebuild) e
  `backend_releases`.
- **Rede:** o backend também entra na rede externa `samu_operacional_net_prod`, onde alcança o SAMU
  Operacional e o OSRM.
- **Scripts:** `scripts/deploy-s0-auditoria.sh`, `deploy-s1-auditoria.sh` e `deploy-s2-auditoria.sh`
  fazem `git pull`, constroem as imagens, aplicam as migrations Prisma pela imagem `builder`, rodam os
  testes e os aceites automatizáveis. `scripts/deploy.sh` é o auxiliar genérico com backup.
- **Logs:** driver `json-file` com rotação de 10 MB e 3 arquivos.

## Lacunas conhecidas

- **Sem despacho para segurança pública.** A única integração de despacho é o SAMU. Eventos PANIC
  orientam 190 por telefone, mas não há envio para Guarda Municipal ou Polícia Militar (SUG-038).
- **Guarnição, veículo e AVL só no esquema.** Os campos `driver*`, `doctor*`, `nurse*`, `officer*`,
  `partner*`, `vehicle*` e `trackerAvl*` de `Station` não aparecem nos DTOs nem no painel.
- **Retenção de dados pessoais incompleta.** `dataRetentionUntil` e `anonymizedAt` não são preenchidos
  nem lidos; não há anonimização automática de usuário nem expurgo de `AuditLog`.
- **Primeiro envio sem fila offline.** A fila do app cobre o rastro e as posições de estação; se o
  `POST /panic-events` inicial falhar por rede, o app mostra erro e não reenfileira.
- **SSE de estações só na réplica local.** `StationsStreamService` usa um `Subject` em memória, sem
  outbox; o barramento entre réplicas existe apenas para eventos de pânico. A janela de GPS cru do snap
  também é por processo.
- **Token no parâmetro de URL.** O SSE recebe o JWT por `?token=`, que pode aparecer em logs de proxy.
