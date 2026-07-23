# Diagnostico FCM/Expo — evento 19/06/2026

## Sumario executivo

Teste de campo com backend vc25 deployado e APK vc25 instalado: **foreground OK** (poll); **background/bloqueio/morto falham**. Consulta `PanicNotificationLog` no DBeaver confirma **causa raiz do push**: Expo sem credencial **FCM V1** (`Unable to retrieve the FCM server key`). SMS paralelo falha com **Twilio HTTP 400** (problema separado).

## Evidencia — `PanicNotificationLog` (19/06/2026 ~11:42)

| attempt_type | success | error | Interpretacao |
|--------------|---------|-------|---------------|
| `EXPO_RESPONSE` | **false** | `Unable to retrieve the FCM server key for the recipient's app...` | **Bloqueio principal** — upload FCM V1 pendente no Expo |
| `TOKEN_LOOKUP` | false | `contact_user_without_device_token` | 3 contatos sem `ExponentPushToken` no banco |
| `SMS_IMMEDIATE` | false | `sms_gateway_http_400` | Twilio rejeitou envio (400) |
| `READ_RECEIPT` | true | — | Contato `84c82ec9...` leu via **app aberto/poll**, nao via push |

### Push — linha decisiva

```
attempt_type: EXPO_RESPONSE
success: false
receipt_status: ERROR
target_token: ExponentPushToken[Re4T4DF-hrhtyfZIoTBy0E]
target_user_id: 84c82ec9-8c2c-4f3f-98c9-83d52f1d34b4
platform: android
error: Unable to retrieve the FCM server key for the recipient's app...
```

O backend **chamou** a Expo Push API. A Expo **nao consegue** entregar ao FCM porque falta a chave V1 em Credentials.

### Contatos sem token (apos corrigir FCM)

Usuarios sem registro em `DeviceToken`:

- `acb54ab3-12bf-4378-886a-7754e945fc25`
- `732b84fe-d7e9-4d22-9e04-59c50a884b2b`
- `669433bc-b148-47a4-85ea-dcc408a99561`

Acao: login no vc25 + permissao de notificacao + confirmar linha em `DeviceToken`.

## SMS — problema separado

Erro `sms_gateway_http_400` indica resposta HTTP 400 da **Twilio** (integracao em `sms-notification.service.ts`). Verificar no servidor:

- `SMS_ENABLED=true`
- `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_MESSAGING_SERVICE_SID`
- Logs: `docker compose logs backend | grep -i twilio`
- Console Twilio → Monitor → Logs (motivo exato do 400)

## O que NAO e o problema

- Logica JS de alarme (`panic-alarm-loop`, task background) — so roda **depois** do FCM entregar
- Canal `emergency-alerts-v3` — irrelevante se push nao chega
- Deploy backend vc25 — ja aplicado; logs provam envio ate a Expo

## Proximas acoes (ordem)

1. **Upload FCM V1 no Expo** — guia: [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md)
2. Validar: `./scripts/test-expo-push.sh 'ExponentPushToken[...]'` com app morto
3. Confirmar no DBeaver: `EXPO_RESPONSE` com `success=true`, `receipt_status=ok`
4. Contatos sem token: relogar no app
5. SMS: investigar Twilio 400 em paralelo

## Item checklist 2.1

**Parcialmente validado (19/06/2026 pos FCM V1)** — entrega push OK (`EXPO_RESPONSE` / `receipt_status=ok`). App morto: som + notificacao nativa; modal visual so ao abrir/tocar notificacao (limite Android). Contatos sem token e SMS Twilio 400 ainda pendentes.

---

## Validacao pos-correcao FCM V1 (19/06/2026 tarde)

| Teste | Resultado |
|-------|-----------|
| Upload FCM V1 Expo (`vitaguard-franca`) | OK |
| `test-expo-push.sh` app morto | Som de alarme (FCM entregou) |
| Panico real app morto contato | Som; `EXPO_RESPONSE` + `receipt_status=ok` |
| App contato ativo | Modal visual + som + `READ_RECEIPT` OK |

**Conclusao:** bloqueio `Unable to retrieve the FCM server key` **resolvido**. Com app morto, e **esperado** nao ver o modal fullscreen ate tocar na notificacao ou abrir o app (`consumePendingPanicAlert` / `getInitialPanicNotification`).

### Plano A implementado (vc26 — 19/06/2026)

| Fix | Descricao | Campo |
|-----|-----------|-------|
| `panic-alarm-loop` | Remove `dismissAllNotificationsAsync` dos pulsos; headless sem `expo-av` | Parcial |
| `background-notification-task` | So pulsos + pending; sem som fantasma headless | Parcial |
| `_layout` | Toque/cold start: `stopPanicAlarmLoop` → modal unico; pos-reconhecimento → `/(tabs)/received` | **Som para apos reconhecer — OK (vc26)** |
| Backend push | `sticky` + `autoDismiss: false` | Pendente validacao (notif ainda some?) |

**Teste vc26:** som para apos reconhecer — **confirmado OK**. Pendente: notificacao persistente app morto, lock screen, abrir modal sem toque (Plano B).

**Plano B implementado (vc27 — 19/06/2026):** plugin `with-panic-lockscreen-fsi` (FSI + `showWhenLocked`/`turnScreenOn`) + `data.autoDismiss`/`data.sticky` no FCM. APK: `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc27_19-06-26_10-57.apk`. **Falhou em campo** — notif some ~2s, FSI nao abre app.

**Causa raiz vc27:** push com `title`/`body` no topo vira mensagem FCM do **sistema** em background/morto; expo-notifications (e o patch FSI) **nao roda**. `autoDismiss`/`sticky` em `data` sao ignorados.

**Plano C (vc28):**
- Backend: push **data-only** (`title`/`message` dentro de `data`, sem title/body no topo)
- Kotlin: `setAutoCancel(false)` + `setOngoing(true)` forcados no panico
- App: prompt configuracao FSI na 1a abertura (Android 14+)

**Regressao vc28:** notificacao sumiu em background — expo apresenta data-only via `CoroutineScope` async; processo morto antes de concluir.

**Plano D (vc30):** `PanicNotificationPresenter` apresenta panico **sincrono** no `onMessageReceived` (background/morto), mantendo data-only + FSI. Foreground continua via fluxo JS do expo.

**Regressao vc28/vc30 data-only:** notificacao sumiu em background — push data-only pode ser ignorado pelo OEM ou title/message nao chegam no FCM data map.

**Plano E (vc31):** push **hibrido** restaurou entrega e FSI parcial, mas notificacao do **sistema** ainda some ~2s (ignora sticky/FSI nativo).

**Plano F (vc32):**
- Backend **data-only** (sem title/body no topo) + tag `panic-{id}`
- `PanicNotificationPresenter`: `setOngoing` + `setTimeoutAfter(0)` + `startActivity` via FSI
- Headless **sem pulsos locais** (competiam com notificacao nativa)
- Notificacao persiste na bandeja ate reconhecimento

**Pos-reconhecimento — push ao dono (confirmado 19/06/2026):** ao reconhecer, `markRead` dispara `notifyOwnerOfReadReceipt` — push Expo com titulo *"Alerta reconhecido"* / *"{contato} reconheceu o seu alerta"* para tokens do **usuario dono do evento**. Teste com logins invertidos entre dois aparelhos (incl. aparelho **sem chip** como usuario): mensagem aparece no dispositivo do **usuario**, nao no contato — **nao e SMS**. Origem: `notifyOwnerOfReadReceipt` em `panic-events.service.ts`.

**Regressao vc32 (Plano F):** voltou a data-only unica — **parou de receber notificacao** (mesmo padrao vc28). Confirma ciclo hibrido vs data-only.

**Plano G (vc33 — quebra o ciclo):** push **duplo por contato** no backend:
1. **Primario data-only** (`type: panic_alert`) → `onMessageReceived` → `PanicNotificationPresenter` (persistente + FSI)
2. **Fallback hibrido** (`type: panic_fallback`, title/body no topo) → bandeja via FCM sistema se (1) falhar no OEM; **nao** passa pelo presenter nativo

| Estrategia | Entrega app morto | Persistencia bandeja | FSI nativo |
|------------|-------------------|----------------------|------------|
| So hibrido (vc31) | OK | Falha (~2s) | Parcial |
| So data-only (vc28/32) | Falha OEM | OK se entregar | OK se entregar |
| **Duplo (vc33)** | Fallback garante | Primario garante se entregar | Primario |

**Teste vc33 (checklist):**
1. Deploy backend + instalar APK vc33 (mesmo binario vc30–32; mudanca e backend + filtro `panic_fallback` no presenter)
2. App morto: **sempre** receber algo (fallback); se primario acordar, notificacao **permanece** na bandeja
3. Reconhecer: notificacoes somem (`dismissAll` + tag `panic-{id}`)

**Plano H implementado (backend — reenvio configuravel):**
- Worker `PanicPushReminderWorkerService` reenvia push **hibrido only** a cada N segundos (default 30, max 6)
- Para quando contato reconhece (`readReceipt`) ou evento deixa de estar `OPEN`
- Configuravel em **Admin → Configuracoes** (`app-settings.json`), sem restart:
  - `panicPushReminderEnabled`
  - `panicPushReminderIntervalSeconds`
  - `panicPushReminderMaxCount`
- Logs em `PanicNotificationLog` com `attemptType=EXPO_REMINDER`

**Plano I (vc34 — auto-abrir background + Antigravity nativo):**
- Reenvios H passam a ser **duplos** (`reminder_primary` data-only + `reminder_fallback` hibrido)
- `PanicNotificationPresenter`: **fallback nativo primeiro** (FSI + `ActivityOptions` API 34); ExpoBuilder como reserva
- `PanicFullScreenIntent`: FSI com `PendingIntent` dedicado + `MODE_BACKGROUND_ACTIVITY_START_ALLOWED`
- `launchAppForPanic`: tenta `startActivity` sem bloquear so por FSI negado
- Modulo `OverlayPermission` (opcional) + prompt unificado FSI + overlay em `emergency-permissions.ts`

**Teste vc34 (checklist):**
1. Deploy backend + instalar APK vc34
2. Contato logado: conceder **Notificacoes em tela cheia** (FSI) — Settings → VitaGuard
3. App morto/minimizado: disparar panico — auto-abrir modal (FSI) + notificacao
4. DBeaver: `EXPO_REMINDER` com `push_kind=reminder_primary` e `reminder_fallback`

**Resultado vc34/vc35 (22/06/2026):** comportamento identico ao vc33 — notificacao chega, toque abre app, auto-abrir so em foreground. **vc35:** todas permissoes (push, FSI, overlay, GPS, microfone) concedidas via tela **Permissoes de alerta** — **sem efeito**. Item 2.1 **nao concluido**. Registro completo: [`TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md`](../../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md).

---

**Teste vc32 (checklist — regressao):**
1. Deploy backend + instalar APK vc32
2. App morto: notificacao **permanece** na bandeja + som; app abre via FSI (Android 14+ permissao)
3. Reconhecer: notificacao some

**Resultado vc32:** regressao — parou de receber notificacao (confirmado em campo).

---

## Evidencia — `PanicNotificationLog` (19/06/2026 ~11:42) — historico pre-fix

Ver tabela no inicio deste documento (erro `Unable to retrieve the FCM server key`).

## Referencias

- [`FCM_FIREBASE_H1_SETUP.md`](../../03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md)
- [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md)
- [`ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`](ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md)
