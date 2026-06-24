# Plano de acao — escalonamento por ligacao telefonica (VitaGuard)

- **Data:** 2026-06-22
- **Status:** Planejado — implementacao **apos** itens prioritarios do [Refinamentos gerais Jun26.md](Refinamentos%20gerais%20Jun26.md)
- **Objetivo:** Complementar push e SMS com **ligacao outbound** quando alerta nao for percebido/reconhecido a tempo
- **Checklist refinamentos:** itens **11.1–11.5** (ver secao 8)

---

## 1. Contexto e motivacao

### 1.1 Problema

| Canal atual | Limite observado |
|-------------|------------------|
| **Push FCM/Expo** | Item **2.1** aberto — auto-abrir falha; depende de OEM, FSI, app instalado |
| **SMS Twilio** | Codificado (`SMS_IMMEDIATE` + escalonamento SLA), mas **falha em producao** (HTTP 400 / credenciais) |
| **App contato** | Requer token, permissoes, app aberto ou toque na notificacao |

### 1.2 Proposta

Ligacao telefonica como **terceira camada** de escalonamento (nao substituta de push):

- **Independe** de FCM, APK, FSI e overlay.
- **Acorda** por ringtone nativo — util para contatos sem app ou com app ignorado.
- Reutiliza **Twilio** (mesmo provedor do SMS) via **Voice API**.

### 1.3 Estrategia de disparo recomendada (MVP)

**Opcao A — Escalonamento em serie (adotada no plano):**

```mermaid
flowchart TD
  T0["T0 — Disparo panico"] --> PUSH["Push + reenvios H"]
  T0 --> SMS0["SMS imediato"]
  PUSH --> WAIT{"readReceipt?"}
  SMS0 --> WAIT
  WAIT -->|Nao, SLA 90s| SMS1["SMS escalonado<br/>ja existe"]
  WAIT -->|Nao, T+120s config| VOICE["Ligacao Twilio<br/>NOVO"]
  WAIT -->|Sim| STOP["Para escalonamento"]
```

**Nao adotar no MVP:** ligacao paralela no T0 (custo alto, risco de spam).

---

## 2. Arquitetura alvo

```mermaid
flowchart LR
  subgraph Backend
    PE["panic-events.service"]
    EP["emergency-expo-push.service"]
    PR["panic-push-reminder.worker"]
    ES["panic-escalation.worker"]
    VN["VoiceNotificationService<br/>NOVO"]
    WH["Twilio webhooks<br/>NOVO"]
  end

  subgraph Externo
    TW_SMS["Twilio SMS"]
    TW_VOICE["Twilio Voice"]
  end

  subgraph Dados
    PNL["PanicNotificationLog"]
    PEL["PanicEscalationLog"]
  end

  PE --> EP --> PNL
  PE --> TW_SMS
  ES --> TW_SMS --> PEL
  ES --> VN --> TW_VOICE --> PEL
  TW_VOICE --> WH --> PE
```

### 2.1 Gatilhos configuraveis (Admin)

| Gatilho | Default MVP | Descricao |
|---------|-------------|-----------|
| `panicVoiceEscalationEnabled` | `false` | Master toggle |
| `panicVoiceDelaySeconds` | `120` | Apos disparo, se evento OPEN |
| `panicVoiceMaxAttempts` | `1` | Por contato por evento |
| Condicao | sem `readReceipt` | Igual SMS escalonado |
| Condicao extra | `voiceAlertOptIn === true` | Por contato |
| `eventType` | `PANIC` only | HEALTH opcional fase 2 |

### 2.2 Confirmacao por voz (fase 2)

- TwiML `<Gather numDigits="1">` — pressionar **1** confirma ouvinte.
- Webhook grava `VOICE_ACK` e pode parar reenvios push (similar a `readReceipt`).

---

## 3. Pre-requisitos (outros refinamentos)

> **Status 16/06/2026:** **10.1**, **2.3** e **4.1** concluidos em deploy/QA — liberado para Fase 0.3+ do plano de voz quando produto decidir iniciar **11.x**.

| Ordem | Item | Motivo | Status |
|-------|------|--------|--------|
| 1 | **10.1** — telefone/email obrigatorio no convite | Sem numero valido nao ha destino | Concluido |
| 2 | **2.3** — SMS Twilio em producao | Validar credenciais Twilio antes de Voice | Concluido |
| 3 | **4.1** — diferenciar panico/saude | Mensagem falada correta no TwiML | Concluido |
| — | **2.1** — background push | Pode retomar em paralelo; voz nao depende | Parcial |

---

## 4. Fases de implementacao

### Fase 0 — Preparacao (sem codigo de voz)

| # | Modulo | Tarefa | Entregavel |
|---|--------|--------|------------|
| 0.1 | **Infra** | Conta Twilio com **Voice** habilitado; numero `From` para outbound | Numero + env vars documentados |
| 0.2 | **Infra** | Corrigir SMS (`SMS_*`, Messaging Service) — item **2.3** | `SMS_IMMEDIATE success=true` |
| 0.3 | **Backend + Mobile + Web** | Item **10.1** — telefone/email obrigatorios, replicar USER → EmergencyContact | DTO + formulario |
| 0.4 | **Legal/Produto** | Texto opt-in LGPD para ligacao de emergencia | Copy para app + termos |

### Fase 1 — Fundacao backend

| # | Modulo | Tarefa | Arquivos / artefatos |
|---|--------|--------|----------------------|
| 1.1 | **Backend** | `VoiceNotificationService` (espelho de `SmsNotificationService`) | `apps/backend/src/notifications/voice-notification.service.ts` |
| 1.2 | **Backend** | Env: `VOICE_ENABLED`, `VOICE_FROM_NUMBER`, reutilizar `SMS_ACCOUNT_SID` / `SMS_AUTH_TOKEN` | `.env.example`, deploy doc |
| 1.3 | **Backend** | Controller webhooks Twilio + validacao `X-Twilio-Signature` | `apps/backend/src/notifications/twilio-voice.controller.ts` |
| 1.4 | **Backend** | TwiML PT-BR estatico MVP (`<Say language="pt-BR">`) | URL `/webhooks/twilio/voice/panic/:id` |
| 1.5 | **Prisma** | Campo `voiceAlertOptIn` em `EmergencyContact` (default false) | migration |
| 1.6 | **Backend** | `app-settings.json`: toggles voz + Admin DTO | `apps/backend/config/app-settings.json`, admin module |

### Fase 2 — Orquestracao escalonamento

| # | Modulo | Tarefa | Detalhe |
|---|--------|--------|---------|
| 2.1 | **Backend** | Estender `PanicEscalationWorkerService` | Apos SLA SMS ou delay voz, chamar `VoiceNotificationService` |
| 2.2 | **Backend** | Logs `PanicEscalationLog`: `channel: 'VOICE'`, `stage: 'VOICE_ATTEMPT'` | Idempotencia `(panicEventId, channel, stage, targetContactId)` |
| 2.3 | **Backend** | Logs `PanicNotificationLog`: `attemptType: 'VOICE_ESCALATION'` (opcional) | Rastreio unificado com push/SMS |
| 2.4 | **Backend** | Parar voz se qualquer `readReceipt` | Mesma regra do worker atual |
| 2.5 | **Backend** | SMS pre-voz opcional: "Voce recebera ligacao VitaGuard" | Reduz percepcao de golpe |

### Fase 3 — Web Admin

| # | Modulo | Tarefa | Tela |
|---|--------|--------|------|
| 3.1 | **Web** | Admin Config: toggles e delays voz | `/admin/config` |
| 3.2 | **Web** | Painel evento ao vivo: ultima tentativa VOICE (status, duracao) | Eventos ao vivo |
| 3.3 | **Web** | CRUD contatos: exibir/editar `voiceAlertOptIn` | Cadastro contatos |

### Fase 4 — Mobile

| # | Modulo | Tarefa | Tela / fluxo |
|---|--------|--------|--------------|
| 4.1 | **Mobile** | Checkbox opt-in "Autorizo ligacoes de emergencia" no convite/aceite contato | Convite + perfil contato |
| 4.2 | **Mobile** | Link para termos / LGPD | Configuracoes ou convite |
| 4.3 | **Mobile** | Item **4.1** — UI diferencia panico vs saude (pre-requisito mensagem voz) | `(tabs)/received` |

### Fase 5 — Validacao e operacao

| # | Modulo | Tarefa | Criterio |
|---|--------|--------|----------|
| 5.1 | **QA** | Teste: panico → sem reconhecer → ligação apos 120s | Ring no celular contato |
| 5.2 | **QA** | Teste: readReceipt antes do delay → sem ligacao | Log `SKIPPED` |
| 5.3 | **QA** | Teste: opt-in false → sem ligacao | Log `NO_VOICE_RECIPIENT` |
| 5.4 | **Docs** | Registrar tentativa em `docs/03-compilacao/problemas-e-solucoes/` se falhar | TENTATIVA_* |
| 5.5 | **Infra** | Monitorar custo Twilio Voice no console | Alerta mensal |

### Fase 6 — Evolucoes (pos-MVP)

| # | Modulo | Tarefa |
|---|--------|--------|
| 6.1 | **Backend** | DTMF confirma → pseudo ack, para reenvios |
| 6.2 | **Backend** | Orquestrador unico push → SMS → voz com metricas |
| 6.3 | **Backend** | HEALTH com SLA proprio (`healthVoiceDelaySeconds`) |
| 6.4 | **Produto** | Integracao estacao/viatura (item **8.1**) |

---

## 5. Modulo a modulo — checklist tecnico

### 5.1 Backend (`apps/backend`)

- [ ] `VoiceNotificationService.sendCall({ to, panicEventId, eventType, contactId })`
- [ ] POST Twilio `Calls.json` com `Url` TwiML dinamico
- [ ] Webhook status: `ringing`, `answered`, `completed`, `no-answer`, `busy`, `failed`
- [ ] Extensao `PanicEscalationWorkerService.processVoiceFallback()`
- [ ] Settings: ler `panicVoiceEscalationEnabled`, `panicVoiceDelaySeconds`, `panicVoiceMaxAttempts`
- [ ] Normalizacao telefone: reutilizar `SmsNotificationService.normalizePhoneNumber`
- [ ] Testes unitarios mock Twilio

### 5.2 Web (`apps/web`)

- [ ] Form Admin config (campos voz)
- [ ] Exibir logs VOICE no detalhe do evento
- [ ] Opt-in no cadastro convite contato (com **10.1**)

### 5.3 Mobile (`apps/mobile`)

- [ ] Opt-in UI + persistencia API
- [ ] Sem codigo nativo especifico para **receber** voz (canal PSTN)
- [ ] Item **4.1** antes do TwiML final

### 5.4 Infra / deploy

- [ ] Variaveis no servidor:

```bash
VOICE_ENABLED=true
VOICE_FROM_NUMBER=+5511XXXXXXXX
SMS_ENABLED=true
SMS_ACCOUNT_SID=...
SMS_AUTH_TOKEN=...
SMS_MESSAGING_SERVICE_SID=...
```

- [ ] URL publica HTTPS para webhooks Twilio (proxy nginx → backend)
- [ ] Twilio Console → Voice → webhook URLs apontando para producao

### 5.5 Banco de dados

- [ ] `EmergencyContact.voiceAlertOptIn Boolean @default(false)`
- [ ] `PanicEscalationLog` — valores `channel='VOICE'`, stages `VOICE_ATTEMPT`, `NO_VOICE_RECIPIENT`, `VOICE_ACK` (fase 2)

---

## 6. Aspectos funcionais e de produto

### 6.1 Script da ligacao (MVP)

> "Alerta VitaGuard. {nome do titular} acionou um alerta de panico. Abra o aplicativo VitaGuard ou ligue para quem possa ajudar. Esta e uma mensagem automatica da Prefeitura de Franca."

Variante **HEALTH** apos item **4.1**.

### 6.2 Consentimento

- Opt-in **explicito** por contato (`voiceAlertOptIn`).
- Telefone **obrigatorio** (item **10.1**).
- Caller ID fixo registrado; SMS aviso opcional antes da ligacao.

### 6.3 Riscos e mitigacoes

| Risco | Mitigacao |
|-------|-----------|
| Falso positivo (toque acidental) | Delay 120s + confirmacao panico no app titular |
| Percepcao de golpe | Caller ID + SMS pre-voz + mensagem padronizada |
| Custo elevado | Max 1 tentativa/contato; toggle Admin; so PANIC no MVP |
| DND bloqueia chamada | Documentar limite; push/SMS continuam |
| LGPD | Opt-in, sem gravacao no MVP, auditoria em `PanicEscalationLog` |

---

## 7. Custos e dependencias externas

| Item | Observacao |
|------|------------|
| Twilio Voice | ~conexao + minuto; estimar por evento × contatos × tentativas |
| Twilio SMS | Ja previsto; corrigir antes de Voice |
| Numero brasileiro | Verificar disponibilidade Twilio BR ou SIP |

Referencia custos: [ANALISE_CUSTO_OPERACIONAL_2026-05-20.md](ANALISE_CUSTO_OPERACIONAL_2026-05-20.md)

---

## 8. Vinculo com Refinamentos gerais Jun26

| Item refinamento | Fase deste plano |
|------------------|------------------|
| **10.1** | Fase 0.3 |
| **2.3** | Fase 0.2 |
| **4.1** | Fase 4.3 / pre-TwiML |
| **11.1** | Fases 1–2 (backend) |
| **11.2** | Fase 3 (web admin) |
| **11.3** | Fase 4 (mobile opt-in) |
| **11.4** | Fase 0.1 + 5 (infra) |
| **11.5** | Fase 5 (QA + docs) |

---

## 9. Referencias

- [`Refinamentos gerais Jun26.md`](Refinamentos%20gerais%20Jun26.md) — ordem de execucao e itens 11.x
- [`TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md)
- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md) — limites push
- `apps/backend/src/notifications/sms-notification.service.ts`
- `apps/backend/src/notifications/panic-escalation.worker.ts`
- [Twilio Voice API](https://www.twilio.com/docs/voice)
- [Twilio TwiML Say pt-BR](https://www.twilio.com/docs/voice/twiml/say#language)
