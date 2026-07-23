# Rastreio: alarme em background nao funciona — 16/06/2026

## Sintoma reportado (teste com v2.03 / vc15)
- **App aberto (foreground):** alarme toca e **para** apos reconhecimento — OK.
- **App fechado / background:** alarme **nao tocou** (ou nao houve alerta audivel).

## O que deveria acontecer (arquitetura atual)

```mermaid
sequenceDiagram
  participant T as Titular dispara
  participant API as Backend
  participant Expo as Expo Push API
  participant FCM as FCM Android
  participant App as VitaGuard morto/suspenso

  T->>API: POST panic-event
  API->>Expo: push sound emergency_alarm channelId emergency-alerts-v2
  Expo->>FCM: entrega
  FCM->>App: notificacao sistema + som do canal
  App->>App: background task (opcional) startEmergencyAlarm
```

Dois caminhos paralelos:
1. **FCM / notificacao do sistema** — deve tocar `emergency_alarm` sem JS (caminho principal com app morto).
2. **Task JS** (`background-notification-task.ts`) — tenta `startEmergencyAlarm` via `expo-av` (secundario; frequentemente falha em headless).

## Hipoteses ranqueadas (mais provavel primeiro)

### H1 — FCM (implementado 17/06/2026, aguarda google-services.json real)

**Infra no repo:**
- `apps/mobile/plugins/with-google-services.js` — copia JSON + plugin Gradle
- `apps/mobile/app.config.js` — `android.googleServicesFile`
- `scripts/verify-fcm-setup.sh` — valida antes do build
- `docs/03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md` — guia completo

**Pendente (usuario):**
1. Baixar `google-services.json` do Firebase para `br.gov.sp.franca.vitaguard`
2. Upload FCM V1 service account no Expo Credentials
3. Rebuild vc21+ e retestar app morto

### H1 — FCM mal configurado no APK local (ALTA) — historico
**Evidencias no repo:**
- Nao existe `google-services.json` em `apps/mobile/`.
- `apps/mobile/android/build.gradle` **nao** aplica plugin `com.google.gms.google-services`.
- `apps/mobile/android/app/build.gradle` sem classpath Google Services.
- APK gerado via `./gradlew assembleRelease` (prebuild local), nao via EAS production com credenciais injetadas.

**Efeito:** token Expo pode ser obtido no login, mas **entrega com app morto** pode falhar ou chegar sem som customizado.

**Como confirmar amanha:**
1. No servidor, consultar `PanicNotificationLog` do evento de teste (`attemptType` EXPO_REQUEST, `receiptStatus`, `success`).
2. No celular contato, com app morto: verificar se **alguma notificacao** aparece na barra (mesmo sem som).
3. `adb logcat | grep -iE 'fcm|firebase|expo|notification'` durante disparo.

**Correcao provavel:**
- Configurar projeto Firebase para `br.gov.sp.franca.vitaguard`.
- Adicionar `google-services.json` via `expo prebuild` / plugin ou manual em `android/app/`.
- Aplicar plugin Google Services no Gradle.
- Rebuild release e retestar.

### H2 — Canal Android `emergency-alerts-v2` criado so em runtime (MEDIA)
**Evidencias:**
- Canal e criado em `ensureEmergencyNotificationChannel()` (`panic-notification.ts`), chamado quando JS roda.
- Push do backend envia `channelId: 'emergency-alerts-v2'` e `sound: 'emergency_alarm'`.
- Se o canal **nao existir** no momento do push (app nunca aberto apos install, ou dados limpos), Android pode usar canal padrao **sem** som customizado.

**Como confirmar:**
- Ajustes do Android > Apps > VitaGuard > Notificacoes: ver se existe canal "Alertas de emergencia".
- Testar: abrir app uma vez (login contato), fechar, disparar panico.

**Correcao provavel:**
- Registrar canal na camada nativa (prebuild plugin) ou usar `expo-notifications` default channel com som no build.
- Garantir que primeiro login sempre chama `bootstrapEmergencyNotifications()`.

### H3 — `expo-av` nao toca em background headless (MEDIA)
**Evidencias:**
- `background-notification-task.ts` chama `startEmergencyAlarm()` — Audio API exige app em foreground na maioria dos dispositivos.
- Remocao dos pulsos locais (v2.03) eliminou reforco que **podia** ter mascarado falha do FCM com app minimizado.

**Efeito:** mesmo com push entregue, som continuo via JS nao inicia com app morto.

**Correcao provavel:**
- Nao depender de `expo-av` em background; confiar no som do push FCM (H1/H2).
- Se precisar som continuo em background: **Foreground Service** Android (`FOREGROUND_SERVICE` + tipo `mediaPlayback` ou `specialUse`) — item futuro, impacta bateria (relacionado 2.2).

### H4 — Otimizacao de bateria / Doze (MEDIA)
**Evidencias:** permissoes declaradas, mas app pode estar "restrito" ou "pausado" nas configuracoes do fabricante.

**Como confirmar:** desativar otimizacao de bateria para VitaGuard; permitir autostart (Xiaomi/Samsung).

### H5 — Token push / backend (BAIXA se foreground recebe eventos)
**Evidencias:** login registra token via `registerPushTokenIfPossible`; poll em foreground encontra eventos — API OK.

**Como confirmar:** tabela `DeviceToken` com token Expo do contato; log `notifyEmergencyContacts` no backend.

### H6 — Payload Expo incompleto para Android (BAIXA-MEDIA)
**Estado atual do backend** (`panic-events.service.ts`):
```json
{
  "sound": "emergency_alarm",
  "priority": "high",
  "channelId": "emergency-alerts-v2",
  "_contentAvailable": true
}
```
**Possivel melhoria:** `priority: "high"` no Expo pode nao mapear para `PRIORITY_MAX` no FCM; testar campo `android` com `priority: "max"` e `channelId` conforme doc Expo Push.

## O que NAO e a causa (descartado no teste v2.03)
- Loop de pulsos locais a cada 5s — removido em v2.03; **regressao confirmada**: background dependia dos pulsos (7301f1f).
- Poll de 60s reabrindo alarme — bloqueado por `isAlertHandled` / `sessionAlertedIds`.

## Causa raiz confirmada (17/06/2026) — atualizado v2.07

### O que funcionava em 7301f1f (modelo WhatsApp)
Com app morto, o **FCM exibe notificacao com som** via push `title + body + sound + channelId`. O JS nao roda — o Android toca o som nativo do canal. Ao abrir o app (toque na notificacao), `openPanicAlert` chama `startPanicAlarmLoop`.

### O que quebrou nas versoes v2.03–v2.06
| Versao | Mudanca | Efeito |
|--------|---------|--------|
| v2.03 | Removeu pulsos e `startPanicAlarmLoop` do `_layout` | Perdeu reforco de alarme |
| v2.06 | Push **data-only** no Android (sem title/body/sound) | **Zero notificacao com app morto** — regressao critica |

### Correcao v2.07
- **Restaurado** codigo de alarme do `7301f1f` (`panic-alarm-loop`, `_layout`, push backend)
- **Mantido** apenas fix de reconhecimento: `acknowledgePanicAlert()` + suprimir `alarm_pulse` no handler
- **Mantido** `parsePanicTaskPayload` (parser correto da task headless)
- **Mantido** canal nativo no `MainApplication` (plugin)

**Correcao v2.08:** foreground sem pulsos (so expo-av); alarme unico no modal; `suppressPanicAlarmForEvent` bloqueia reinicio; push Android `priority: max` mantendo title/body/sound.

## Auditoria: estamos repetindo a mesma estrategia? (17/06/2026)

### O que NUNCA mudou no problema real (app morto)
Com app **morto**, o alarme depende do **FCM exibir notificacao + som nativo** (modelo WhatsApp). O JS **nao roda**. Nenhuma versao v2.02–v2.08 alterou de forma decisiva a hipotese **H1** (credenciais Firebase / `google-services.json`).

### Estrategias repetidas (ja testadas, background continua falhando)

| Estrategia | Versoes que repetiram | Resultado |
|------------|----------------------|-----------|
| Restaurar codigo `7301f1f` (pulsos + `_layout` + push title/body) | v2.04, v2.07 | Background ainda falhou em campo |
| Pulsos so em background (`backgroundReinforcement`) | v2.04, v2.05 | Nao ajuda app morto (JS nao roda) |
| `parsePanicTaskPayload` / task headless | v2.06, v2.07 | Irrelevante se FCM nao acorda o app |
| Push `android.priority: max` | v2.05, v2.08 | Incremento marginal; nao resolve sozinho |
| Canal nativo `MainApplication` + `defaultChannel` | v2.05–v2.08 | Mitiga H2; nao substitui H1 |
| Registro antecipado da task (`register-panic-background`) | v2.05–v2.08 | Nao afeta app morto |

### Estrategia que PIOROU (nao repetir)
| Estrategia | Versao | Resultado |
|------------|--------|-----------|
| Push **data-only** Android (sem title/body/sound) | v2.06 | Zero notificacao com app morto |

### O que v2.08 faz de diferente (escopo honesto)
- **Foreground:** corrige triplo disparo (layout + modal + poll) e pulsos apos reconhecimento — problema **distinto** do background.
- **Background:** mesma aposta do `7301f1f` + `priority: max` — **nao e estrategia nova** para app morto.

### Proximo passo que ainda NAO foi executado (unico caminho novo)
1. **Confirmar entrega FCM** — `PanicNotificationLog` + notificacao na barra (com ou sem som).
2. Se push chega sem som → H2 (canal).
3. Se push **nao chega** → **H1 obrigatorio:** Firebase + `google-services.json` + plugin Gradle + rebuild.
4. So apos H1 resolvido: retestar `7301f1f`/v2.08 em campo.

**Conclusao:** sim, estavamos em circulo nas correcoes JS/pulsos/parser. O proximo passo nao e outra variante de `panic-alarm-loop` — e **validar e corrigir entrega FCM nativa (H1)**.

| # | Acao | Esforco | Impacto |
|---|------|---------|---------|
| 1 | **Retestar v2.04** com pulsos so em background; validar foreground + app morto | 30 min | Resolve regressao 7301f1f |
| 2 | Confirmar entrega push no DB (`PanicNotificationLog`) e na barra do Android | 30 min | Isola H1 vs H3 |
| 2 | Configurar Firebase + `google-services.json` + plugin Gradle; rebuild vc16 | 2–3 h | Resolve H1 se confirmado |
| 3 | Garantir canal nativo com som `emergency_alarm` antes do primeiro push | 1–2 h | Resolve H2 |
| 4 | Testar com otimizacao de bateria desligada | 15 min | Descarta H4 |
| 5 | Avaliar Foreground Service para som continuo em background | 4+ h | So se FCM tocar 1x mas insuficiente |

## Checklist de teste E2E (repetir apos correcao)
1. Contato: login, conceder notificacoes, abrir app 1x, **fechar completamente** (swipe away).
2. Titular: disparar **novo** evento de panico (novo `panicEventId`).
3. Contato: em 30s — notificacao na barra? som? vibracao?
4. Abrir app pelo toque na notificacao — modal de reconhecimento?
5. Reconhecer — alarme para?
6. Registrar: versao app, modelo Android, logs backend.

## Arquivos relevantes
- `apps/mobile/lib/background-notification-task.ts`
- `apps/mobile/lib/panic-notification.ts`
- `apps/mobile/lib/emergency-alarm.ts`
- `apps/mobile/app.config.js` (plugin expo-notifications)
- `apps/backend/src/panic-events/panic-events.service.ts` (payload Expo)
- `apps/mobile/android/` (FCM nativo — **pendente configuracao**)

## Estrategia consolidada (17/06/2026)

Ver documento mestre: **`ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`**

Resumo:
- Git: `google-services.json` **nunca** existiu antes de `620d9a3` — nao houve delete.
- “Funcionou antes” = provavelmente app **minimizado** (JS + pulsos), nao **morto** (FCM).
- Firebase FCM ≠ PostgreSQL — camadas de entrega push vs banco de dados.
- Proximo passo: H1 completo (JSON + Expo FCM V1 + rebuild + teste swipe away).

## Referencias
- `ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`
- `BACKGROUND_EXECUCAO_2.1_2026-06-16.md`
- `FIX_ALARME_POS_RECONHECIMENTO_2026-06-16.md`
- `SESSAO_2026-06-17_ENCERRAMENTO.md`
- [Expo Push — FCM credentials](https://docs.expo.dev/push-notifications/fcm-credentials/)
- [Expo — custom sounds](https://docs.expo.dev/versions/latest/sdk/notifications/#custom-notification-sounds)
