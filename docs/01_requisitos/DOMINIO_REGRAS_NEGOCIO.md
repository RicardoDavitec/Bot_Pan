# Domínio — Regras de Negócio do Bot_Pan (RN-001 a RN-045)

- **Data:** 15/10/2026 · **Revisão:** 18/11/2026 (RN-045)
- **Fonte:** código em `apps/backend` (derivado) + decisões PO normativas quando indicado na regra
- **Status:** Rascunho para revisão do professor Ricardo (S4.P1); RN-045 aprovada PO, pendente implementação
- **Plano:** Auditoria Corretiva Bot_Pan, S4.P1 (`docs/05_progresso/planos_ativos/anexos/S4_coerencia_doc-01_10_26.md`); RN-045 → linha níveis (`niveis_abrangencia_capabilities-18_11_26-08_46.md`)

## Como ler

Cada regra tem um número RN-0XX estável: o número não muda e não é reaproveitado. A regra descreve o que
o código faz hoje e aponta o arquivo e o símbolo de onde foi derivada, além do teste automatizado que a
cobre, quando existe. Quando uma regra mudar por decisão de negócio, o texto não é sobrescrito em silêncio:
acrescenta-se uma nota de revisão com data e item do plano (exemplo: RN-006, revisada por S4.P6). Valores
padrão citados (segundos, dias, limites) podem ser alterados por variável de ambiente ou pela tela de
Configurações; o nome da variável ou chave aparece junto da regra.

## Índice por domínio

| Domínio | Regras |
|---|---|
| Acionamento e ciclo do evento | RN-001, RN-002, RN-003, RN-005, RN-006, RN-010, RN-028, RN-029, RN-039, RN-042 |
| Localização e rastro | RN-004, RN-008 |
| Áudio de emergência | RN-014, RN-040 |
| Reconhecimento e SAMU | RN-009, RN-011, RN-012 |
| Escalonamento | RN-015, RN-016 |
| Notificação e entrega | RN-030, RN-031, RN-032, RN-033, RN-034, RN-043 |
| Sala de comunicação do evento | RN-035, RN-036, RN-045 |
| Visibilidade e acesso | RN-013, RN-037, RN-038, RN-041, RN-044 |
| Conta, cadastro e identificação | RN-007, RN-019, RN-020, RN-026, RN-027 |
| Vínculo de contato | RN-022, RN-023 |
| Cuidadores e marketplace | RN-017, RN-018 |
| Estações e unidades móveis | RN-021 |
| Privacidade (LGPD) e auditoria | RN-024, RN-025 |

---

## Acionamento e ciclo do evento

### RN-001 - Acionamento nunca é recusado por relógio do aparelho ou falha de infraestrutura

**Regra:** O alerta é sempre gravado. Se o horário do aparelho for ilegível ou ausente, usa-se o horário do
servidor; se estiver no futuro, é limitado ao horário do servidor; o desvio é medido e, acima da tolerância
(`CLOCK_SKEW_TOLERANCE_S`, padrão 60 s), o evento é aceito, sinalizado e auditado (`clock_skew_detected`).
Se o contador do código público falhar ou colidir, o evento é gravado com código de contingência ou, em
último caso, sem código. Princípio: degradar o dado é aceitável; perder o alerta, nunca.

**Origem:** `apps/backend/src/panic-events/clock-skew.util.ts` - `resolveCapturedAt`;
`apps/backend/src/panic-events/panic-events.service.ts` - `create`, `auditClockSkew`, `createWithPublicCode`.

```ts
return {
  capturedAt: device.getTime() > now.getTime() ? now : device,
  ...
  suspect: Math.abs(clockSkewS) > clockSkewToleranceS(),
};
```

**Teste:** `apps/backend/src/panic-events/clock-skew.util.spec.ts`;
`apps/backend/src/panic-events/panic-events.service.spec.ts` ("S1.P1 — relógio do aparelho nunca recusa
socorro"); `apps/backend/src/panic-events/panic-public-code.spec.ts`.

### RN-002 - Notificação, sala e auditoria acessória não desfazem o evento gravado

**Regra:** Depois que o evento é gravado, o disparo de notificações aos contatos e a abertura da sala rodam
em segundo plano; falha nesses passos é registrada em log e não invalida a criação. As auditorias de desvio
de relógio e de posição são best-effort: falha ao auditar não derruba o alerta.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create` (chamadas a
`notifyEmergencyContacts(...).catch` e `room.seed(...).catch`), `auditClockSkew`, `auditLocationUpdate`.

```ts
// Disparo de notificação é best-effort: falha de push não invalida a criação do evento.
this.notifyEmergencyContacts(userId, panicEvent).catch((error: unknown) => {
```

**Teste:** sem teste dedicado.

### RN-003 - O tipo do evento é limitado pelo serviço contratado do titular

**Regra:** Titular com `service = PANIC` só gera evento PANIC; com `HEALTH`, só HEALTH; com `BOTH`, o tipo
segue a indicação do aparelho (eventType, triggerMode HEALTH, perfil de risco informado ou modo saúde do
dispositivo). O `triggerMode` padrão é `HEALTH` para evento de saúde e `DEFAULT` para pânico.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create`;
`apps/backend/src/auth/auth.constants.ts` - `clampEventTypeToService` (mesma regra, usada na integração SAMU).

```ts
const eventType =
  currentUser?.service === 'HEALTH' ? 'HEALTH'
    : currentUser?.service === 'BOTH' ? hintedType : 'PANIC';
```

**Teste:** sem teste dedicado.

### RN-005 - Ciclo do evento e encerramento pelo titular

**Regra:** O evento nasce `OPEN`. Passa a `ACKNOWLEDGED` por reconhecimento humano (RN-009) ou importação
SAMU (RN-012). O titular dono do evento pode encerrá-lo (`CLOSED`), preservando o primeiro `closedAt`.
Evento `CLOSED` não aceita novo subevento de localização.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create` (`status: 'OPEN'`), `close`,
`createSubEvent`.

```ts
if (ownedEvent.status === 'CLOSED') {
  throw new BadRequestException('Evento encerrado nao permite novo sub-evento.');
}
```

**Teste:** sem teste dedicado.

### RN-006 - Só o titular ativo aciona alerta próprio

**Regra (código atual):** Somente usuário com perfil `TITULAR` e conta `ACTIVE` aciona pânico ou saúde; o
tipo permitido é limitado por `service` (RN-003). Ser também contato de outro titular não impede o acionamento.

**Origem:** `apps/backend/src/auth/profile.ts` - `canTriggerOwnAlert`;
`apps/backend/src/panic-events/panic-events.service.ts` - `create`.

```ts
export function canTriggerOwnAlert(u: ProfileUser | null | undefined): boolean {
  return isTitular(u) && isActive(u);
}
```

**Teste:** `apps/backend/src/auth/profile.spec.ts`; `apps/backend/src/panic-events/panic-events.service.spec.ts`
("PF1.P3 — pânico bloqueado só por perfil").

> **Revisada por S4.P6 (15/10/2026).** Decisão do PO: o `CUIDADOR` passa a poder acionar SAÚDE e PÂNICO em
> nome de um titular que ele cuida. O evento continua pertencendo ao titular (`userId` = vítima) e grava
> quem apertou (`triggeredByUserId`) e com qual perfil (`triggeredByRole`: `TITULAR` ou `CUIDADOR`). O
> pedido traz `onBehalfOfUserId`; o backend exige cuidador ACTIVE, vínculo em `CaregiverHealthUser` e titular
> apto por `canTriggerOwnAlert`. O tipo segue limitado pelo `service` do titular, o modo é sempre `DEFAULT`
> (nunca camuflado) e o perfil de saúde do aparelho do cuidador é ignorado. Origem:
> `panic-events.service.ts` - `resolveTrigger`; teste: `panic-events/caregiver-trigger.spec.ts`.

### RN-010 - Perfil de risco de saúde (LOW, MEDIUM, HIGH)

**Regra:** O perfil de risco (`healthRiskProfile`) aceita `LOW`, `MEDIUM` ou `HIGH`. Só é gravado em evento
HEALTH; em evento PANIC fica nulo. Se o acionamento não informar, usa-se o perfil salvo no dispositivo. No
backend, o perfil é registrado no evento e na auditoria de criação e exibido a quem recebe o alerta; **não**
altera SLA, canal, destinatários nem prioridade de escalonamento. No app, o padrão é `HIGH`.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create`, `normalizeHealthRiskProfile`;
`apps/backend/src/panic-events/dto/create-panic-event.dto.ts` e
`apps/backend/src/devices/dto/sync-device.dto.ts` - `@IsIn(['LOW', 'MEDIUM', 'HIGH'])`;
`apps/mobile/app/(tabs)/index.tsx` - `useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH')`.

```ts
const healthRiskProfile =
  eventType === 'HEALTH'
    ? normalizedRiskProfile ?? this.normalizeHealthRiskProfile(deviceContext?.healthRiskProfile) ?? null
    : null;
```

**Teste:** sem teste dedicado.

### RN-028 - Código público do evento: AAMMDD + sequência + dígito módulo 11

**Regra:** O `publicCode` tem 11 dígitos: data AAMMDD no fuso `America/Sao_Paulo`, sequência do dia com 4
dígitos e dígito verificador módulo 11 (pesos 2 a 9 da direita para a esquerda; resultado acima de 9 vira 0).
A sequência é atômica por dia (UPSERT em `panic_code_counter`). O dígito permite ao operador detectar código
ditado errado por telefone.

**Origem:** `apps/backend/src/panic-events/panic-event-code.ts` - `yymmddPrefix`, `checkDigit`,
`composePublicCode`; `apps/backend/src/panic-events/panic-events.service.ts` - `nextPublicCodeSeq`.

```ts
let digit = 11 - (sum % 11);
if (digit > 9) digit = 0;
```

**Teste:** `apps/backend/src/panic-events/panic-public-code.spec.ts` (inclui virada de dia em
America/Sao_Paulo).

### RN-029 - Até 9.999 códigos numerados por dia; acima disso, contingência

**Regra:** A sequência numerada vai até 9.999 por dia (`MAX_DAILY_SEQ`). O 10.000º evento do dia **não é
recusado**: recebe código de contingência `AAMMDD` + `X` + 4 caracteres base36 aleatórios, sem dígito
verificador. O mesmo código de contingência é usado em colisão ou contador indisponível (RN-001).

**Origem:** `apps/backend/src/panic-events/panic-event-code.ts` - `MAX_DAILY_SEQ`, `contingencyPublicCode`,
`composePublicCode`; `apps/backend/src/panic-events/panic-events.service.ts` - `createWithPublicCode`.

```ts
return Number.isInteger(seq) && seq >= 1 && seq <= MAX_DAILY_SEQ
  ? composePublicCode(prefix, seq)
  : contingencyPublicCode(prefix);
```

**Teste:** `apps/backend/src/panic-events/panic-public-code.spec.ts` ("seq acima de 9999 gera código de
contingência").

> Observação: o resumo do plano descrevia "máximo de 9.999 eventos por dia". O código limita a numeração,
> não a quantidade de eventos.

### RN-039 - Termos da API em português brasileiro

**Regra (S4.P7, decisão do PO em 15/10/2026):** os termos aceitos pela API e os nomes usados nas regras seguem o
português brasileiro. A entrada aceita os termos em português com ou sem acento, em qualquer caixa, com espaço
ou hífen, e os traduz para o valor gravado no banco. Os termos em inglês continuam aceitos por compatibilidade
com APKs e integrações antigas. Termo desconhecido é recusado com 400 e a mensagem lista os termos em português.

| Campo | Termos em português (principal primeiro) | Valor gravado |
|-------|------------------------------------------|---------------|
| Tipo do evento (`eventType`) | `PANICO`, `EMERGENCIA_PANICO`, `SEGURANCA` | `PANIC` |
| | `SAUDE`, `EMERGENCIA_SAUDE`, `EMERGENCIA_MEDICA` | `HEALTH` |
| Modo de acionamento (`triggerMode`) | `PADRAO`, `NORMAL` | `DEFAULT` |
| | `CAMUFLAGEM`, `CAMUFLADO`, `DISFARCE`, `DISFARCADO` | `CAMOUFLAGE` |
| | `SAUDE` | `HEALTH` |
| Perfil de risco (`healthRiskProfile`) | `BAIXO` / `MEDIO`, `MODERADO` / `ALTO` | `LOW` / `MEDIUM` / `HIGH` |
| Serviço do usuário (`service`) | `PANICO` / `SAUDE` / `AMBOS`, `PANICO_E_SAUDE` | `PANIC` / `HEALTH` / `BOTH` |
| Resposta do contato (`status`) | `RECONHECIDO`, `ESTOU_INDO`, `VOU_AJUDAR` | `ACKNOWLEDGED` |
| | `RECUSADO`, `NAO_POSSO`, `NAO_POSSO_ATENDER` | `REJECTED` |

**Origem:** `apps/backend/src/common/termos-ptbr.ts` - glossários e decorator `TermoPtBr`, aplicado em
`CreatePanicEventDto`, `AcknowledgeAlertDto`, `SyncDeviceDto`, `RequestSamuSosDto`, `RegisterDto`,
`CreateUserDto` e `UpdateUserDto`. O serviço de eventos usa os mesmos glossários (`traduzirTermo`).

```ts
export const TIPO_EVENTO: Glossario<'PANIC' | 'HEALTH'> = {
  PANIC: ['PANICO', 'EMERGENCIA_PANICO', 'SEGURANCA', 'PANIC'],
  HEALTH: ['SAUDE', 'EMERGENCIA_SAUDE', 'EMERGENCIA_MEDICA', 'HEALTH'],
};
```

**Teste:** `apps/backend/src/common/termos-ptbr.spec.ts` (passa pelo `ValidationPipe` real).

### RN-042 - Operador encerra o evento e avisa o grupo

**Regra (S4.P9, decisão do PO em 15/10/2026):** OPERADOR ou ADMIN_MASTER encerra o evento em três situações:
tentativa frustrada de contato com todo o grupo do titular (titular, contatos com vínculo ATIVO e cuidadores
vinculados, cada um com ao menos uma tentativa "Não atendeu" e ninguém "Atendeu"); contato efetivo com o
titular ou com alguém do grupo (uma tentativa "Atendeu"); ou inatividade — nenhuma atividade interativa
(acionamento, ponto de rastro, mensagem na sala, leitura ou resposta de contato) há
`operatorCloseInactivityMinutes` (padrão 120 min, nas Configurações do painel). O encerramento grava quem
encerrou, o motivo e a observação, e envia SMS e e-mail a todos do grupo. O titular recebe texto neutro
(pode estar sob coação); o grupo recebe o motivo e a orientação de ligar 190 ou 192. Fora dessas situações o
pedido é recusado com 400 e a mensagem diz o que falta.

**Origem:** `apps/backend/src/panic-events/operator-close.rules.ts` - `closeEligibility`, `closeMessage`;
`apps/backend/src/panic-events/operator-close.service.ts` - `status`, `registerAttempt`, `close`;
rotas `GET /panic-events/:id/operator-close`, `POST /panic-events/:id/contact-attempts`,
`POST /panic-events/:id/operator-close`; painel: `apps/web/src/components/admin/operator-close-modal.tsx`.

**Teste:** `apps/backend/src/panic-events/operator-close.spec.ts`.

---

## Localização e rastro

### RN-004 - Origem do acionamento é imutável

**Regra:** Na criação, a posição e o endereço do acionamento são copiados para os campos `trigger*`
(`triggerLatitude`, `triggerLongitude`, `triggerAccuracyM`, `triggerCapturedAt`, `triggerAddress*`).
Subeventos atualizam apenas a posição corrente e anexam o ponto ao `locationTrail` (jsonb); os campos
`trigger*` nunca são reescritos.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create`, `createSubEvent`.

```ts
// Anexo atomico no jsonb; trigger* nunca entram neste update.
```

**Teste:** `apps/backend/src/panic-events/panic-events.service.spec.ts` ("S2.P4 — origem do acionamento
imutavel").

### RN-008 - Ponto geograficamente incoerente é gravado e sinalizado, nunca descartado

**Regra:** A cada subevento calcula-se a velocidade implícita (haversine) entre o ponto anterior e o novo.
Acima de `TRACK_MAX_SPEED_KMH` (padrão 200 km/h) o ponto é marcado `suspect: true`, gravado no rastro e
auditado (`panic_event_location_updated`). Dado degradado é preferível a dado ausente.

**Origem:** `apps/backend/src/panic-events/geo-coherence.util.ts` - `maxTrackSpeedKmh`, `assessCoherence`;
`apps/backend/src/panic-events/panic-events.service.ts` - `createSubEvent`.

```ts
/** Nunca descarta o ponto: so sinaliza. Dado degradado > dado ausente. */
return { speedKmh: Math.round(speedKmh), suspect: speedKmh > limitKmh };
```

**Teste:** `apps/backend/src/panic-events/geo-coherence.spec.ts`.

---

## Áudio de emergência

### RN-014 - Áudio de emergência: duração, permissão e retenção

**Regra:** A gravação tem duração padrão de 30 s (app `RECORD_SECONDS = 30`; backend grava
`audioDurationS ?? 30`). Só são aceitos formatos de áudio da lista permitida, até 15 MB, com extensão
derivada do MIME e nunca do nome enviado. **Consentimento específico (S4.P8, decisão do PO em 15/10/2026):**
gravar áudio exige um consentimento próprio, separado do aceite dos termos (RN-024), versionado
(`AUDIO_CONSENT_VERSION`, padrão `2026-10-audio`) e revogável. O app pergunta uma vez ao titular e oferece o
interruptor "Gravar áudio ao acionar o alerta" no Perfil; a decisão vai para `PUT /auth/me/audio-consent`,
que grava versão, data e IP (`audio_consent_*`) e audita `AUDIO_CONSENT_GRANTED` ou `AUDIO_CONSENT_REVOKED`.
Sem consentimento o app não liga o microfone, `POST /panic-events/:id/audio` responde 403 e apaga o arquivo,
e o áudio enviado junto com a criação é descartado — **o alerta nunca é recusado por falta de áudio**. A
permissão de microfone do sistema continua sendo pedida antes de gravar. O áudio e sua referência são expurgados após
`AUDIO_RETENTION_DAYS` (padrão 365 dias), com verificação a cada 6 h e auditoria de cada expurgo.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `create` (`audioDurationS: dto.audioDurationS ?? 30`);
`apps/backend/src/panic-events/audio-upload.config.ts` - `PANIC_AUDIO_MIME`, `PANIC_AUDIO_MAX_BYTES`;
`apps/backend/src/panic-events/audio-retention.worker.ts` - `audioRetentionDays`, `AudioRetentionWorkerService`;
`apps/mobile/lib/permissions.ts` - `Audio.requestPermissionsAsync`.
`apps/backend/src/privacy/audio-consent.ts` - `hasAudioConsent`, `audioConsentFields`;
`apps/backend/src/panic-events/panic-events.controller.ts` - `attachAudio`, `create`.

```ts
const DEFAULT_RETENTION_DAYS = 365;
export function audioRetentionDays(): number {
  const parsed = Number(process.env.AUDIO_RETENTION_DAYS);
```

**Teste:** `apps/backend/src/privacy/audio-consent.spec.ts`; `apps/backend/src/panic-events/audio-upload-route.spec.ts`; `apps/backend/src/panic-events/audio-retention.worker.spec.ts`;
`apps/backend/src/panic-events/audio-upload.spec.ts`.

### RN-040 - Quem pode ouvir o áudio, e toda escuta é auditada

**Regra:** Podem ouvir o áudio: o titular dono do evento; staff (OPERADOR, ADMIN_MASTER) com conta ACTIVE;
contato com vínculo ATIVO; cuidador vinculado ao titular, somente em evento HEALTH; cliente M2M com escopo
`events:read`. Qualquer outro recebe 404 (sem revelar que o áudio existe). Toda escuta grava
`panic_audio_listened` com o papel de quem ouviu.

**Origem:** `apps/backend/src/panic-events/panic-audio.service.ts` - `canListen`, `open`.

```ts
if (ev.eventType === 'HEALTH' && isCuidador(user)) {
```

**Teste:** `apps/backend/src/panic-events/panic-audio.service.spec.ts`.

---

## Reconhecimento e SAMU

### RN-009 - Visualizar não é reconhecer

**Regra:** Abrir o alerta (confirmação de leitura) grava apenas `firstViewedAt`/`firstViewedById` e o recibo
de leitura; o status não muda. O evento só passa a `ACKNOWLEDGED` quando um contato ATIVO declara "Estou
indo" (`acknowledgeAlert`) ou quando staff reconhece no painel (`acknowledgeByAdmin`); o autor e o horário
ficam em `recognizedById`/`recognizedAt`.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `markAsRead`, `acknowledgeAlert`,
`acknowledgeByAdmin`.

```ts
// S2.P1 (SUG-025): visualizar nao e reconhecer. Status intocado; so a primeira visualizacao.
```

**Teste:** `apps/backend/src/panic-events/panic-ack-semantics.spec.ts`.

### RN-011 - Recusa de contato sem outro reconhecimento devolve o evento e escala ao operador

**Regra:** Quando um contato recusa e nenhum outro contato reconheceu: se o evento estava `ACKNOWLEDGED` pelo
próprio contato que recusa (ou sem autor, caso legado), volta a `OPEN`; se já estava `OPEN`, permanece. Em
ambos os casos registra-se `ALL_CONTACTS_REJECTED` com próximo canal `OPERATOR`. Reconhecimento feito por
operador ou por outro contato não é desfeito pela recusa.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `handleContactRejection`.

```ts
const byStaffOrOther = panicEvent.recognizedById !== null && panicEvent.recognizedById !== contactUserId;
if (byStaffOrOther) return false;
```

**Teste:** `apps/backend/src/panic-events/panic-ack-semantics.spec.ts`.

### RN-012 - Importação pelo SAMU é eixo próprio e não fecha nem rebaixa o atendimento

**Regra:** Importar o evento no SAMU grava `samuStatus = IMPORTED`, protocolo e id de atendimento, e o log
`TARM_IMPORT`. O status de atendimento só sobe (`OPEN` para `ACKNOWLEDGED`); nunca apaga reconhecimento
humano nem fecha a sala. Em evento importado, a recusa de um contato não reabre nem escala o evento.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `markImportedBySamu`,
`handleContactRejection` (`if (panicEvent.samuStatus === 'IMPORTED') return false;`).

```ts
const promote = event.status === 'OPEN';
... samuStatus: 'IMPORTED', ...(promote ? { status: 'ACKNOWLEDGED', recognizedAt: new Date() } : {}),
```

**Teste:** `apps/backend/src/panic-events/panic-samu-import.spec.ts`.

---

## Escalonamento

### RN-015 - SLA de reconhecimento por contato, com fallback SMS e voz

**Regra:** Um worker varre a cada 15 s (`PANIC_ESCALATION_POLL_MS`, mínimo 5 s) os eventos `OPEN`. O SLA de
reconhecimento é de 90 s para PANIC (`panicEscalationSlaSeconds`) e 180 s para HEALTH
(`healthEscalationSlaSeconds`), mínimo 10 s. Só reconhecimento declarado (`ACKNOWLEDGED`) interrompe o SLA;
visualização não. Vencido o SLA, envia-se uma única vez SMS de fallback aos contatos ATIVO. Para PANIC, com
`panicVoiceEscalationEnabled`, após `panicVoiceDelaySeconds` (padrão 120 s) faz-se ligação de voz, uma vez
por evento, apenas para contatos com `voiceAlertOptIn`, limitada a `panicVoiceMaxAttempts`.

**Origem:** `apps/backend/src/notifications/panic-escalation.worker.ts` - `processPendingEscalations`,
`processSmsFallback`, `processVoiceEscalation`; `apps/backend/src/admin/app-settings.types.ts` -
`DEFAULT_APP_SETTINGS`.

```ts
const panicSla = this.normalizeSla(settings.panicEscalationSlaSeconds, 90);
const healthSla = this.normalizeSla(settings.healthEscalationSlaSeconds, 180);
```

**Teste:** `apps/backend/src/notifications/escalation-policy.spec.ts` (bloco do worker).

### RN-016 - Escada contato, operador, 190/192, com backoff e limite de tentativas

**Regra:** Sem reconhecimento após o SLA do contato, dispara `OPERATOR_ALARM` (push aos operadores ACTIVE do
ramo do evento). Sem reconhecimento após `SLA_OPERATOR_ACK_S` (padrão 180 s, mínimo 30 s e nunca menor que o
SLA do contato + 30 s), dispara `EMERGENCY_NUMBER`: orienta ligar 190 (PANIC) ou 192 (HEALTH) aos contatos
que não recusaram, e ao titular com texto neutro, sem o número, porque ele pode estar sob vigilância do
agressor. Evento `OPEN` com mais de `ESCALATION_MAX_AGE_S` (padrão 3.600 s) não escala. Cada estágio
concluído roda uma vez; falha retenta com backoff `2 × 2^n` s, até 5 tentativas (`MAX_STAGE_ATTEMPTS`).

**Origem:** `apps/backend/src/notifications/escalation-policy.ts` - `resolveEscalationSlas`, `dueStages`,
`emergencyNumberFor`, `backoffDelayS`, `canRetryStage`;
`apps/backend/src/notifications/panic-escalation.worker.ts` - `processStagedEscalation`, `alarmOperators`,
`adviseEmergencyNumber`.

```ts
export const BACKOFF_BASE_S = 2;
export const MAX_STAGE_ATTEMPTS = 5;
...
return eventType === 'HEALTH' ? '192' : '190';
```

**Teste:** `apps/backend/src/notifications/escalation-policy.spec.ts`.

---

## Notificação e entrega

### RN-030 - Só vínculo ATIVO recebe notificação; SMS imediato junto com o push

**Regra:** Push, SMS, voz, sala e lembretes consideram apenas vínculos de contato com status `ATIVO`. No
acionamento, cada contato recebe SMS imediato em paralelo ao push (para cobrir app offline), deduplicado por
contato e telefone. Contato sem telefone válido ou sem token de dispositivo gera log de falha
(`sms_no_valid_phone`, `contact_user_without_device_token`).

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `notifyEmergencyContacts`.

```ts
const links = await this.prisma.emergencyContact.findMany({
  where: { userId: ownerUserId, status: 'ATIVO' },
```

**Teste:** `apps/backend/src/panic-events/panic-events.service.spec.ts` ("PF1.P4 — notificações só para
vínculos ativos").

### RN-031 - Push Expo: duas mensagens por contato, canal emergency-alerts-v3, só o token mais recente

**Regra:** Para cada contato usa-se apenas o token Expo mais recente (ordenado por `updatedAt` desc). Cada
contato recebe duas mensagens: uma data-only (acorda o apresentador do app) e uma híbrida de fallback
(garante a exibição), ambas no canal Android `emergency-alerts-v3`.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `notifyEmergencyContacts`
(`latestExpoByUser`); `apps/backend/src/notifications/emergency-expo-push.service.ts` -
`buildDualPushEntries`.

```ts
if (!latestExpoByUser.has(row.userId)) {
  latestExpoByUser.set(row.userId, row);
}
```

**Teste:** sem teste dedicado.

### RN-032 - Status de entrega é derivado dos logs, nunca literal

**Regra:** O status por contato é calculado a partir de `panicNotificationLog`: `DELIVERED` se houve SMS
imediato com sucesso, push aceito sem erro no recibo, ou leitura confirmada; `PENDING` se ainda não há
tentativa; `FAILED` com o motivo da primeira tentativa falha. O campo legado `received` passa a refletir
`DELIVERED`.

**Origem:** `apps/backend/src/panic-events/notification-delivery.util.ts` - `deriveContactDelivery`;
`apps/backend/src/panic-events/panic-events.service.ts` - `getNotificationStatus`.

```ts
const delivered = sms || push || readAt !== null;
```

**Teste:** `apps/backend/src/panic-events/notification-delivery.spec.ts`.

### RN-033 - Em modo camuflagem, o aviso de leitura ao titular é disfarçado

**Regra:** Quando um contato visualiza o alerta, o titular recebe push de confirmação. Se o evento foi
acionado em `CAMOUFLAGE`, o título é "Atualizacao do pedido" e o texto "A sua pizza esta a caminho!", sem
nome do contato. Isso vale **somente** para o titular. Contatos, cuidadores, operadores e SAMU **não**
recebem texto disfarçado — ver RN-044.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `notifyOwnerOfReadReceipt`.

```ts
const isCamouflage = triggerMode === 'CAMOUFLAGE';
const title = isCamouflage ? 'Atualizacao do pedido' : 'Alerta visualizado';
```

**Teste:** sem teste dedicado.

### RN-043 - O titular nunca recebe alarme do próprio acionamento

**Regra:** Em todos os modos (`DEFAULT`, `CAMOUFLAGE`, `HEALTH`) e canais (Expo Push, Web Push, SMS imediato,
voz, escalonamento, sirene da PWA aberta), o usuário principal **nunca** é destinatário do alarme gerado
pelo evento que ele mesmo (ou cuidador em seu nome) disparou. Contato com o mesmo `userId` do titular ou do
acionador, ou com o mesmo telefone do titular, é filtrado antes do envio. Na PWA, a lista `/panic-events/received`
e o `PwaAlarmWatcher` também excluem eventos cujo `userId` é o do usuário logado.

**Origem:** `apps/backend/src/panic-events/self-alert-recipients.ts` - `isSelfAlertRecipient`;
`panic-events.service.ts` - `notifyEmergencyContacts`; `apps/web/src/components/pwa/pwa-alarm-watcher.tsx`.

**Teste:** `apps/backend/src/panic-events/self-alert-recipients.spec.ts`.

### RN-044 - Camuflagem do titular é visível a contatos, cuidadores, operadores e SAMU

**Regra:** Quando o evento foi acionado com `triggerMode = CAMOUFLAGE`, quem responde ou opera o atendimento
**precisa saber** que o titular está em modo camuflado. O campo `triggerMode` já viaja no payload de
`/panic-events/received` e no stream ao vivo. SMS imediato, Web Push e Expo Push aos contatos incluem
aviso explícito ("Titular em modo camuflado"). Telas de alerta recebido (APK e PWA), lista ao vivo do
painel operador e superfícies equivalentes do cuidador exibem selo/rótulo de camuflagem. O disfarce de
UI e de push de leitura (RN-033) permanece **só no lado do titular**. Camuflagem de ícone/launcher
continua exclusiva do APK Android.

**Revisão:** 04/11/2026 — decisão PO; aplica-se a Bot_Pan (backend, web/PWA, mobile) e deve ser espelhada
no samu-operacional nas telas que consomem o mesmo evento.

**Origem:** `apps/backend/src/panic-events/camouflage-notice.ts`;
`notifyEmergencyContacts` / canais de notificação; UIs de received e painel live.

**Teste:** `apps/backend/src/panic-events/camouflage-notice.spec.ts`.

### RN-045 - Chat do titular em camuflagem nasce desligado (opt-in com ciência do risco)

**Regra (normativa PO 18/11/2026; implementação pendente):** Em evento com `triggerMode = CAMOUFLAGE`, o
titular **não** entra nem escreve na sala de chat **por padrão**. Contatos, cuidadores e operadores seguem
as regras de sala (RN-035, RN-036) e o selo de camuflagem (RN-044). O titular só participa do chat desse
evento após **opt-in** explícito com aviso versionado do risco de exposição ao agressor; o aceite é
auditado (versão do texto + timestamp). Default do produto = chat desligado. RN-033 (push disfarçado ao
titular) permanece independentemente do opt-in. Transversal aos níveis de abrangência: em tenant sem
capability `chat` não há sala; com `chat`, esta regra ainda restringe o titular em camuflagem.

**Documento canônico:** `docs/01_requisitos/rn_003_chat_titular_camuflagem.md` (id RN-003 no padrão 12).
**Espelho produto:** RN-BP-30.

**Origem (alvo):** seed/join/write da sala em `panic-event-room` + preferência/opt-in auditado; UIs APK/PWA.

**Teste:** a criar com a implementação (linha `niveis_abrangencia_capabilities`).

### RN-034 - SMS leva deep link para o alerta

**Regra:** O SMS imediato e o SMS de fallback por SLA incluem o link
`https://panico.franca.sp.gov.br/alerta/<id>` para abrir o alerta. No Android esse endereço é App Link
do VitaGuard (`/.well-known/assetlinks.json`). O esquema `botaodopanico://received/<id>` continua válido
para mensagens antigas. O texto distingue saúde e pânico.

**Origem:** `apps/backend/src/notifications/panic-alert-link.ts`;
`apps/backend/src/panic-events/panic-events.service.ts` - `buildImmediateSmsMessage`;
`apps/backend/src/notifications/panic-escalation.worker.ts` - `buildSmsMessage`.

```ts
const linkPart = panicAlertSmsSuffix(panicEventId);
```

**Teste:** `apps/backend/src/notifications/panic-alert-link.spec.ts`.

---

## Sala de comunicação do evento

### RN-035 - Sala semeada com titular, contatos ATIVO e cuidadores, respeitando as chaves de sala

**Regra:** Ao criar o evento, a sala é semeada uma única vez. Não há sala se o titular desligou
`roomToolEnabled`. Entram: o titular (se `roomJoinEnabled` dele não for falso), os contatos com vínculo
`ATIVO` e `roomJoinEnabled`, e os cuidadores (perfil CUIDADOR) vinculados ao titular com `roomJoinEnabled`,
sem duplicar participantes.

**Revisão 18/11/2026:** em `triggerMode = CAMOUFLAGE`, o titular **não** é semeado/habilitado na sala enquanto
o opt-in de chat em camuflagem estiver desligado — ver **RN-045**. Contatos e cuidadores elegíveis
continuam sendo semeados.

**Origem:** `apps/backend/src/panic-events/panic-event-room.service.ts` - `seed`.

```ts
if (!event || event.user.roomToolEnabled === false) return;
```

**Teste:** sem teste dedicado para o `seed` (o filtro por `ATIVO` é verificado em
`apps/backend/src/panic-events/panic-events.service.spec.ts`, "PF1.P4").

### RN-036 - Sala só aceita escrita com atendimento em curso; conversa privada sob consentimento

**Regra:** A sala aceita mensagem apenas com o evento em `OPEN`, `ACKNOWLEDGED` ou `IN_PROGRESS`; mensagens
vazias ou com mais de 2.000 caracteres são recusadas. Conversa privada só entre participantes da sala, com
outra pessoa, e somente se nenhum dos dois desligou `roomPrivateEnabled` (o operador sempre pode). O par é
identificado de forma ordenada. A lista de salas só aparece para conta ACTIVE com `roomJoinEnabled`.

**Origem:** `apps/backend/src/panic-events/panic-event-room.rules.ts` - `ROOM_ACTIVE_STATUSES`,
`canWriteRoom`, `ROOM_BODY_MAX`, `orderedPair`; `apps/backend/src/panic-events/panic-event-room.service.ts` -
`assertWritable`, `assertPair`, `listRooms`.

```ts
export const ROOM_ACTIVE_STATUSES = ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] as const;
export const ROOM_BODY_MAX = 2000;
```

**Teste:** `apps/backend/src/panic-events/panic-event-room.service.spec.ts`;
`apps/backend/src/panic-events/panic-samu-import.spec.ts` ("sala escrevivel em OPEN, ACKNOWLEDGED e
IN_PROGRESS").

---

## Visibilidade e acesso

### RN-013 - Stream ao vivo e listagem geral de eventos só para OPERADOR e ADMIN_MASTER

**Regra:** O stream SSE de eventos em tempo real (com replay por `Last-Event-ID`) e a listagem administrativa
de todos os eventos exigem perfil `OPERADOR` ou `ADMIN_MASTER` (ou cliente M2M com escopo `events:read`). O
mesmo vale para o stream e a gestão de estações (RN-021).

**Origem:** `apps/backend/src/panic-events/panic-events.controller.ts` - `stream`, `findAllForAdmin`;
`apps/backend/src/stations/stations.controller.ts` - `stream`.

```ts
@Sse('stream')
@UseGuards(RolesGuard)
@Roles('OPERADOR', 'ADMIN_MASTER')
@Scopes('events:read')
```

**Teste:** sem teste dedicado do papel (`apps/backend/src/auth/roles.guard.spec.ts` cobre o guard com
escopos M2M).

### RN-037 - Cuidador enxerga somente eventos HEALTH dos titulares que cuida

**Regra:** No histórico de recebidos, o cuidador vê apenas eventos `HEALTH` dos titulares ligados ao seu
perfil (`healthUsers`). Eventos PANIC desses titulares não aparecem para ele, salvo se também for contato
ATIVO (RN-041).

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `findCaregiverReceived`, `findReceivedOne`.

```ts
where: { userId: { in: healthUserIds }, eventType: 'HEALTH', ... }
```

**Teste:** sem teste dedicado (o recorte HEALTH do cuidador é testado para áudio em
`apps/backend/src/panic-events/panic-audio.service.spec.ts`).

### RN-038 - Payload ao contato e ao cuidador sem CPF e e-mail; evento alheio responde 404

**Regra:** Eventos entregues a contato ou cuidador trazem do titular apenas id, nome e telefone, sem CPF e
sem e-mail (minimização, LGPD art. 6º, III). Quem não é contato ATIVO nem cuidador vinculado recebe 404, sem
revelar que o evento existe. O histórico é paginado: padrão 50, teto 100, cursor `before`.

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `contactFacingSelect`,
`findReceivedOne`, `RECEIVED_PAGE_DEFAULT`, `RECEIVED_PAGE_MAX`.

```ts
const contactFacingSelect = {
  ...panicEventSelect,
  user: { select: { id: true, name: true, phone: true } },
} as const;
```

**Teste:** `apps/backend/src/panic-events/received-history.spec.ts`.

### RN-041 - Contato vê apenas eventos posteriores ao aceite do vínculo

**Regra:** O marco de acesso do contato é a data de aceite do vínculo (`acceptedAt`); em vínculos legados sem
aceite, a data de criação do vínculo. Eventos anteriores ao marco não aparecem na lista nem podem ser abertos
por id (404). Entregue em S3.P1 (15/10/2026).

**Origem:** `apps/backend/src/panic-events/panic-events.service.ts` - `contactAccessSince`,
`findContactReceived`, `findReceivedOne`.

```ts
export function contactAccessSince(link: { acceptedAt: Date | null; createdAt: Date }): Date {
  return link.acceptedAt ?? link.createdAt;
}
```

**Teste:** `apps/backend/src/panic-events/received-history.spec.ts`.

---

## Conta, cadastro e identificação

### RN-007 - Conta fora de ACTIVE não acessa nem aciona

**Regra:** Login e refresh são recusados para contas `PENDING`, `REJECTED` e `INACTIVE` (esta com orientação
de usar "Esqueci minha senha" para reativar). Token de pessoa com conta fora de `ACTIVE` recebe 403 em
qualquer rota; token M2M não tem status. Titular `PENDING` que tenta acionar recebe 403 com orientação:
"Em emergencia, ligue 190 (Policia) ou 192 (SAMU)".

**Origem:** `apps/backend/src/auth/jwt-auth.guard.ts` (conta fora de ACTIVE);
`apps/backend/src/auth/auth.service.ts` - `login`, `refresh`;
`apps/backend/src/panic-events/panic-events.service.ts` - `create`.

```ts
if (user && user.typ !== 'service' && user.accountStatus !== 'ACTIVE') {
```

**Teste:** `apps/backend/src/auth/password-change.guard.spec.ts` ("JwtAuthGuard barra conta fora de
ACTIVE"); `apps/backend/src/panic-events/panic-events.service.spec.ts` ("S1.P6 — titular fora de ACTIVE não
aciona").

### RN-019 - Conta nasce PENDING; ACTIVE só por staff ou pela política de autoaprovação

**Regra:** Cadastro sem staff identificado nasce `PENDING`, mesmo que o cliente declare origem
"assistida". Cadastro assistido por staff no painel nasce `ACTIVE` (ou no status que o staff pedir). Na rota
pública, as exceções são as políticas do painel: `autoApprovePanicSignup` (padrão ligada) — titular com
serviço `PANIC` nasce `ACTIVE`; `autoApproveContactSignup` (padrão desligada) — perfil `CONTATO` nasce
`ACTIVE`. Ambas auditadas como `account_auto_approved`. Saúde, pânico e saúde e cuidador continuam na fila.
Ao aprovar, grava-se quem aprovou e quando; ao
recusar, o motivo.

**Origem:** `apps/backend/src/users/account-approval.ts` - `initialAccountStatus`, `approvalTrail`;
`apps/backend/src/auth/auth.service.ts` - `register`, `publicSignupStartsActive`.

```ts
if (!actor || !isStaff(actor)) return 'PENDING';
if (requested) return requested;
return source === 'ASSISTED_PANEL' ? 'ACTIVE' : 'PENDING';
```

**Teste:** `apps/backend/src/users/account-approval.spec.ts`.

### RN-020 - Identificação mínima e login por e-mail, CPF ou telefone

**Regra:** Titular exige CPF (cruzamento SIGS); todo usuário exige e-mail ou telefone. No cadastro público,
celular válido é obrigatório para titular, contato e cuidador. E-mail ou CPF já cadastrado gera 409 com
orientação "Esqueci minha senha" (nunca assume conta existente). O login aceita e-mail, CPF (11 dígitos) ou
telefone (10 a 13 dígitos); telefone compartilhado por mais de uma conta não autentica.

**Origem:** `apps/backend/src/auth/identity.ts` - `assertMinimumIdentity`, `parseLoginIdentifier`,
`findUserByLoginIdentifier`; `apps/backend/src/auth/auth.service.ts` - `register`, `signupPhone`.

```ts
if (u.role === 'TITULAR' && !u.cpf) {
  throw new BadRequestException('CPF é obrigatório para o titular.');
}
```

**Teste:** `apps/backend/src/auth/identity.spec.ts`.

### RN-026 - Cadastro público só aceita TITULAR, CONTATO e CUIDADOR

**Regra:** O cadastro aberto (web "Solicitar cadastro" e APK) só pode pedir os perfis `TITULAR`, `CONTATO` ou
`CUIDADOR`; sem indicação, assume `TITULAR`. `OPERADOR` e `ADMIN_MASTER` só são criados por staff. Cuidador
cadastrado já recebe perfil de cuidador vazio.

**Origem:** `apps/backend/src/auth/auth.constants.ts` - `PUBLIC_SIGNUP_ROLES`;
`apps/backend/src/auth/dto/register.dto.ts` - `@IsIn([...PUBLIC_SIGNUP_ROLES])`;
`apps/backend/src/auth/auth.service.ts` - `signupRole`.

```ts
export const PUBLIC_SIGNUP_ROLES = ['TITULAR', 'CONTATO', 'CUIDADOR'] as const;
```

**Teste:** sem teste dedicado.

### RN-027 - Serviço HEALTH ou BOTH exige matrícula SIGS para ativar

**Regra:** Titular com serviço `HEALTH` ou `BOTH` não pode ser ativado sem matrícula SIGS. `service` só
existe para `TITULAR` e `OPERADOR`; para os demais perfis é nulo.

**Origem:** `apps/backend/src/auth/auth.constants.ts` - `serviceRequiresSigs`, `ROLES_WITH_SERVICE`;
`apps/backend/src/users/users.service.ts` - `assertSigsForActivation`.

```ts
if (accountStatus !== 'ACTIVE') return;
if (!serviceRequiresSigs(service)) return;
```

**Teste:** sem teste dedicado.

---

## Vínculo de contato

### RN-022 - Ciclo do vínculo: PENDENTE, ATIVO, ENCERRADO

**Regra:** Só titular cadastra contato de emergência. O vínculo nasce `PENDENTE`; o convidado aceita (vira
`ATIVO`, grava `acceptedAt` e passa a ter `contact = true`) ou recusa (vira `ENCERRADO`). O vínculo pode ser
encerrado pelo contato (com justificativa), pelo titular ou pelo operador (com motivo); o histórico é
preservado. Não se pode ser contato de si mesmo, e só existe um vínculo aberto (PENDENTE ou ATIVO) por par.
Usuário com perfil `CONTATO` não pode retirar o papel de contato (só deixar vínculos ou cancelar a conta);
nos demais perfis, retirar o papel encerra todos os vínculos abertos.

**Origem:** `apps/backend/src/contacts/contacts.service.ts` - `ensureTitular`, `createPendingLink`,
`acceptInvite`, `leaveAsContact`, `retireContactRole`, `OPEN_STATUSES`.

```ts
const OPEN_STATUSES = ['PENDENTE', 'ATIVO'] as const;
```

**Teste:** `apps/backend/src/contacts/contacts-end.spec.ts`; `apps/backend/src/contacts/contacts-retire.spec.ts`;
`apps/backend/src/contacts/contacts-quota-s0p4.spec.ts` (auto-vínculo e vínculo duplicado).

### RN-023 - Busca de contato com cota e convite com prazo

**Regra:** A busca por nome exige ao menos duas palavras ou cinco letras, é limitada a 2 buscas por titular
a cada 15 minutos, considera só contas ACTIVE e devolve no máximo 5 resultados com nome e município. Esgotada
a cota, o titular ainda pode convidar por entrada manual. Sem resultado local e com `sigsSearchEnabled`, a
busca cai no SIGS. Convite para quem não tem conta vale 7 dias; o reenvio do aviso é limitado a uma vez por
hora; ao se cadastrar, convites abertos para o celular ou CPF da pessoa viram vínculos `PENDENTE`.

**Origem:** `apps/backend/src/contacts/contacts.service.ts` - `CONTACT_SEARCH_MAX_PER_WINDOW`,
`CONTACT_SEARCH_WINDOW_MS`, `normalizeSearchName`, `search`, `CONTACT_INVITE_TTL_MS`,
`CONTACT_INVITE_RESEND_MS`, `consumeInvitesFor`.

```ts
export const CONTACT_SEARCH_MAX_PER_WINDOW = 2;
export const CONTACT_SEARCH_WINDOW_MS = 15 * 60 * 1000;
export const CONTACT_INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
```

**Teste:** `apps/backend/src/contacts/contacts-search.spec.ts`; `apps/backend/src/contacts/contacts-quota-s0p4.spec.ts`;
`apps/backend/src/contacts/contacts-manual-invite.spec.ts`; `apps/backend/src/contacts/contacts-invite.spec.ts`;
`apps/backend/src/contacts/contacts-sigs-search.spec.ts`.

---

## Cuidadores e marketplace

### RN-017 - Cuidador só atende titular de saúde; agenda sem sobreposição e com tempo de trânsito

**Regra:** Cuidador só pode ser associado a usuário `TITULAR` com serviço `HEALTH` ou `BOTH`. Na agenda, o
fim deve ser maior que o início (turno pernoite permitido), não se repete o mesmo dia e período, intervalos
do mesmo dia não se sobrepõem e, entre titulares diferentes, há um intervalo mínimo de trânsito
(`caregiverTransitGapMinutes`, padrão 10 min, entre 0 e 180).

**Origem:** `apps/backend/src/caregivers/caregivers.service.ts` - `validateHealthUserIds`,
`validateSchedules`, `transitGapMinutes`; `apps/backend/src/caregivers/caregiver-schedule-rules.ts` -
`assertCaregiverScheduleRules`.

```ts
if (user.service !== 'HEALTH' && user.service !== 'BOTH') {
```

**Teste:** `apps/backend/src/caregivers/caregiver-schedule-rules.spec.ts`.

### RN-018 - Contratação de cuidador no marketplace

**Regra:** Só titular de saúde, ou contato de um titular de saúde, busca e contrata cuidador. O pedido só
pode cair dentro da disponibilidade livre de um cuidador ACTIVE, nasce `PENDING`, não é duplicado para o
mesmo horário e é respondido uma única vez (aceite ou recusa); no aceite, a disponibilidade é rechecada.

**Origem:** `apps/backend/src/caregivers/caregiver-marketplace.service.ts` - `resolveTitular`, `createHire`,
`respondHire`.

```ts
throw new ForbiddenException('Somente titular saúde ou contato de um titular saúde pode buscar cuidador');
```

**Teste:** sem teste dedicado.

---

## Estações e unidades móveis

### RN-021 - Estações fixas e móveis, rastreador único e filtros de qualidade do GPS

**Regra:** Estação fixa exige latitude e longitude e não aceita rastreador. Estação móvel pode ter um usuário
rastreador, que precisa estar ACTIVE e só pode estar vinculado a uma estação. Só estação móvel ativa aceita
posição em tempo real. A posição é recusada se o rastreio estiver desligado pelo administrador, se a
acurácia passar de `gpsMaxAccuracyMeters` (padrão 80 m) ou se o deslocamento for menor que
`gpsMinDistanceMeters` (padrão 15 m). Gestão e stream de estações são restritos a OPERADOR e ADMIN_MASTER.
Diferente do evento de socorro (RN-001, RN-008), aqui o dado ruim é recusado.

**Origem:** `apps/backend/src/stations/stations.service.ts` - `reportPositionById`, `persistPosition`,
`assertTrackerAvailable`, validação de tipo (`StationKind.FIXED` / `StationKind.MOBILE`);
`apps/backend/src/stations/stations.controller.ts` - `@Roles('OPERADOR', 'ADMIN_MASTER')`.

```ts
if (kind === StationKind.FIXED && payload.trackerUserId) {
  throw new BadRequestException('Estacao fixa nao aceita rastreador vinculado');
}
```

**Teste:** `apps/backend/src/stations/gps-tracking.util.spec.ts` (distância); regras de vínculo e filtros sem
teste dedicado.

---

## Privacidade (LGPD) e auditoria

### RN-024 - Consentimento versionado e retenção do log de busca

**Regra:** Quando o cliente declara o aceite dos termos, gravam-se versão (`CONSENT_VERSION`, padrão
`2026-10`), data e IP; aceite repetido da mesma versão não regrava, e cliente antigo sem versão não grava
nada. O log de busca de contatos (`ContactSearchLog`, dado pessoal) é expurgado após
`SEARCH_LOG_RETENTION_DAYS` (padrão 90 dias), com verificação a cada 6 h. A retenção do áudio está na RN-014.

**Origem:** `apps/backend/src/privacy/consent.ts` - `currentConsentVersion`, `consentFields`;
`apps/backend/src/privacy/data-retention.worker.ts` - `searchLogRetentionDays`, `purgeSearchLogs`;
`apps/backend/src/auth/auth.service.ts` - `login`, `register`.

```ts
if (!version) return null;
if (current?.consentVersion === version) return null;
return { consentVersion: version.slice(0, 32), consentAt: now, consentIp: ip };
```

**Teste:** `apps/backend/src/privacy/privacy.spec.ts`.

### RN-025 - Auditoria registra a origem da requisição

**Regra:** Toda escrita em `AuditLog` feita dentro de uma requisição HTTP grava IP (primeiro IP do proxy),
user-agent (até 300 caracteres) e `requestId`. Escritas fora de requisição (workers) ficam sem origem, sem
erro. Ações sensíveis auditadas incluem criação, leitura, reconhecimento, recusa e encerramento de evento,
importação SAMU, escuta de áudio, expurgo de áudio, convite e aceite de contato, e autoaprovação de conta.

**Origem:** `apps/backend/src/common/request-origin.ts` - `requestOrigin`;
`apps/backend/src/common/request-context.ts` - `auditOrigin`; `apps/backend/src/audit/audit.service.ts`.

```ts
return origin ? { ip: origin.ip, userAgent: origin.userAgent, requestId: origin.requestId } : {};
```

**Teste:** `apps/backend/src/audit/audit-origin.spec.ts`; `apps/backend/src/privacy/privacy.spec.ts`
("origem da requisicao").

---

## Perguntas de negócio em aberto

Copiadas de `docs/05_progresso/planos_ativos/anexos/S4_coerencia_doc-01_10_26.md`, seção "Outras perguntas
de negocio em aberto":

1. Contato de confiança pode **cancelar** alerta falso? Hoje só titular e operador.
2. Qual o **SLA** (*Service Level Agreement*, acordo de nível de serviço) de reconhecimento? Sem alvo não há
   como alarmar atraso.
3. Trote e mau uso: existe fluxo de penalização? Qual a taxonomia de `incidentOutcome`?
4. O que é o módulo `snap/`? Captura de foto ou *snapshot* de estado?
5. **Dois perfis, dois destinos:** PANIC vai para Guarda Municipal ou PM e HEALTH para SAMU? **Não há módulo
   de despacho para segurança pública** — só SAMU. Onde está o roteamento do perfil de violência doméstica?
   (SUG-038, possivelmente a maior lacuna funcional do produto.)
