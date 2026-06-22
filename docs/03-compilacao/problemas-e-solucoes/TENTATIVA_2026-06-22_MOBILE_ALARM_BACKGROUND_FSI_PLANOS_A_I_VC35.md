# Tentativa tecnica — item 2.1 alarme background contato (Planos A–I + permissoes vc35)

- **Data inicio:** 2026-06-16 (pos commit `a84399f`)
- **Data encerramento desta rodada:** 2026-06-22
- **Escopo:** `apps/mobile`, `apps/backend`, push FCM/Expo, Kotlin nativo (FSI/overlay)
- **Checklist:** item **2.1** em [`Refinamentos gerais Jun26.md`](../../05-gestao-projeto/geral/Refinamentos%20gerais%20Jun26.md)
- **Status:** **MAL SUCEDIDA** para o objetivo final (auto-abrir modal com app morto/minimizado/tela bloqueada). Entrega de push e reconhecimento manual **OK**.

---

## 1. Problema alvo (item 2.1)

Contato de emergencia deve receber alerta de panico com:

| Cenario | Comportamento esperado |
|---------|------------------------|
| App em **foreground** | Modal visual + som + vibracao |
| App **minimizado** | Notificacao persistente + som + **abrir app/modal automaticamente** |
| App **morto** (swipe kill) | Idem minimizado |
| **Tela bloqueada** | Idem + acender tela / FSI |

**Criterio de sucesso E2E nao atingido:** auto-abrir modal/FSI em background/morto/bloqueado, mesmo apos conceder **todas** as permissoes na tela **Permissoes de alerta** (vc35): push, FSI, overlay, GPS, microfone.

---

## 2. Ponto de partida — commit `a84399f`

| Campo | Valor |
|-------|-------|
| Hash | `a84399fe75ea566610563770934851a116c31e5f` |
| Data | 2026-06-16 |
| Mensagem | `docs(geral): atualizar checklist refinamentos jun26_16-06-26_11-13` |
| Estado | Item 2.1 marcado como pendente; refinamentos mobile/web listados |

A partir deste commit iniciou-se a sequencia de correcoes de alarme background (vc13 → vc35).

---

## 3. Cronologia de tentativas (commits e planos)

### Fase 0 — Infraestrutura e regressões iniciais (16–17/06)

| Commit | vc | Tentativa | Resultado em campo |
|--------|-----|-----------|-------------------|
| `7301f1f` | 13 | Execucao background + otimizacao bateria | Base para headless; alarme ainda instavel |
| `90bb82a` | 14 | Corrigir alarme repetido apos reconhecimento | Parcial — som repetia |
| `9c104e8` | 15 | Simplificar alarme; parar apos reconhecimento | Parcial |
| `414727a` | — | Docs: rastrear falha background | Registro sessao 16/06 |
| `d7db533` | 16 | Restaurar alarme background com pulsos | Parcial |
| `9fa5fb0` | 18 | Corrigir alarme headless | Parcial |
| `f83bb95` | 19 | Restaurar comportamento commit `7301f1f` | Parcial |
| `3d2eafc` | 20 | Separar alarme foreground vs push max | Foreground melhor |
| `620d9a3` | 21 | Infra FCM Firebase H1 (`vitaguard-franca`) | Pre-requisito FCM |
| `4a5f261` | — | Docs estrategia H1 | — |
| `0739204` | 23 | FCM Expo prefeitura + limpeza token | Corrigiu projeto Firebase |
| `d7c8d1b` | 24 | Restaurar alarme background minimizado | Parcial |
| `9bebd4b` | 25 | Canal push v3 + bootstrap token | Push comecou a chegar apos FCM V1 |

**Bloqueio inicial (pre-vc25):** Expo sem credencial FCM V1 — `Unable to retrieve the FCM server key`. Resolvido com upload FCM V1 no Expo (`vitaguard-franca`). Ver [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md).

---

### Plano A — vc26 (`fbd019c`, 19/06)

**Hipotese:** fluxo JS de notificacao/modal e headless competindo; som nao parava apos reconhecer.

**Mudancas:**
- `panic-alarm-loop`: remove `dismissAllNotificationsAsync` dos pulsos
- `background-notification-task`: so pulsos + pending; sem som fantasma headless
- `_layout`: toque/cold start → modal unico; pos-reconhecimento → `/(tabs)/received`
- Backend: `sticky` + `autoDismiss: false` no payload

**Resultado:**
- **OK:** som para apos reconhecer
- **FALHA:** notificacao persistente app morto; lock screen; modal sem toque

---

### Plano B — vc27 (`bd476a6`, 19/06)

**Hipotese:** FSI nativo + `showWhenLocked`/`turnScreenOn` via plugin `with-panic-lockscreen-fsi`.

**Mudancas:**
- Plugin Kotlin FSI + flags lock screen
- `data.autoDismiss` / `data.sticky` no FCM

**Resultado em campo:** **FALHA**
- Notificacao some ~2s
- FSI nao abre app

**Causa identificada:** push com `title`/`body` no topo vira mensagem FCM do **sistema** em background/morto; `expo-notifications` e patch FSI **nao executam** (`onMessageReceived` do delegate customizado nao roda no path hibrido). `autoDismiss`/`sticky` em `data` ignorados pelo sistema.

---

### Plano C — vc28 (`c3c2474`, 19/06)

**Hipotese:** push **data-only** (title/message so em `data`) forca `onMessageReceived` → presenter nativo.

**Mudancas:**
- Backend: sem title/body no topo Expo push
- Kotlin: `setAutoCancel(false)` + `setOngoing(true)`
- Prompt FSI na 1a abertura (Android 14+)

**Resultado:** **REGRESSAO** — notificacao sumiu em background (processo morto antes do `CoroutineScope` async do Expo apresentar data-only).

---

### Plano D — vc30 (`e421f53`, 19/06)

**Hipotese:** `PanicNotificationPresenter` apresenta panico **sincrono** no `onMessageReceived`.

**Mudancas:**
- Presenter nativo sincrono em background/morto
- Mantem data-only + FSI

**Resultado:** **REGRESSAO** similar vc28 — data-only ignorado por OEM ou title/message nao chegam no map FCM `data`.

---

### Plano E — vc31 (`759f5db`, 19/06)

**Hipotese:** push **hibrido** restaura entrega; presenter como fallback.

**Mudancas:**
- Restaura title/body no topo
- Presenter nativo como fallback

**Resultado em campo:**
- **OK:** entrega ~2s; som
- **FALHA:** notificacao sistema some ~2s; FSI parcial; sticky/FSI nativo ignorados

---

### Plano F — vc32 (`a3c98ce`, 19/06)

**Hipotese:** data-only + presenter com `setOngoing` + `setTimeoutAfter(0)` + FSI; headless sem pulsos locais.

**Mudancas:**
- Backend data-only + tag `panic-{id}`
- Headless sem pulsos (competiam com notif nativa)

**Resultado:** **REGRESSAO** — parou de receber notificacao (mesmo padrao vc28).

**Licao:** alternar **somente** hibrido **ou** somente data-only quebra entrega em parte dos cenarios OEM.

---

### Plano G — vc33 (`13cf948`, 19/06)

**Hipotese:** push **duplo por contato** quebra o ciclo hibrido vs data-only.

**Mudancas (backend `emergency-expo-push.service.ts`):**
1. **Primario data-only** (`type: panic_alert`, `pushKind: primary`) → `onMessageReceived` → `PanicNotificationPresenter`
2. **Fallback hibrido** (`type: panic_fallback`, `pushKind: panic_fallback`) → bandeja via FCM sistema

**Resultado em campo (pos-deploy):**
- **OK:** notificacao **chega**; toque abre app; som
- **FALHA:** auto-abrir so com app em **foreground** (via listener JS `_layout.tsx`)
- FSI nativo **nao dispara** quando fallback hibrido e o que o usuario ve

---

### Plano H — backend (`67d2c44`, 19/06)

**Hipotese:** reenvios periodicos mantem contato acordado enquanto evento OPEN sem readReceipt.

**Mudancas:**
- Worker `PanicPushReminderWorkerService`
- Config Admin: `panicPushReminderEnabled`, intervalo, max count
- Logs `EXPO_REMINDER` em `PanicNotificationLog`

**Resultado:** reenvios funcionam; **nao resolve** auto-abrir — reenvios iniciais eram **so hibrido** (mesmo bypass do presenter).

---

### Plano I — vc34 (`f4aa15f` + `6d15080`, 22/06)

**Hipotese:** reforco nativo Antigravity + reenvios duplos + overlay module.

**Mudancas:**
- Reenvios H passam a ser **duplos** (`reminder_primary` + `reminder_fallback`)
- `PanicNotificationPresenter`: fallback nativo primeiro; `ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED` (API 34)
- `PanicFullScreenIntent`: PI dedicado + FSI
- `launchAppForPanic`: tenta `startActivity` sem bloquear so por FSI negado
- Modulo `OverlayPermission` + prompt FSI/overlay bootstrap

**Resultado em campo (22/06, pos vc34):**
- Comportamento **identico** ao vc33
- Notificacao chega; toque abre; auto-abrir so foreground
- FSI e overlay **ja configurados manualmente** antes do vc34 — sem efeito

---

### Plano J (implicito) — vc35 (`24e4a3b`, 22/06)

**Hipotese:** usuarios nao concediam FSI/overlay corretamente; tela centralizada de permissoes resolve.

**Mudancas:**
- Tela `/alert-permissions` (push, FSI, overlay, GPS, microfone)
- `OverlayPermissionModule`: `isFullScreenIntentGranted`, `openFullScreenIntentSettings`, `openNotificationSettings`, `openOverlaySettings`
- Card em Perfil → **Gerenciar permissoes de alerta**
- Bootstrap `emergency-permissions.ts` simplificado

**Teste final (22/06 — usuario confirmou):**
- **Todas** as autorizacoes concedidas via perfil do app (badges **Concedida**)
- Comportamento **inalterado**: mesmo resultado vc33/vc34

**Conclusao desta rodada:** o gargalo **nao e** falta de permissao FSI/overlay na UI. E arquitetural no caminho FCM hibrido vs data-only.

---

## 4. Sintese do comportamento observado (estado final vc35)

| Cenario | Notificacao | Som | Auto-abrir modal | Abrir ao tocar |
|---------|-------------|-----|------------------|----------------|
| Foreground | N/A (JS) | OK | **OK** (listener JS) | OK |
| Minimizado | OK (~2s visivel?) | OK | **FALHA** | OK |
| Morto | OK | OK | **FALHA** | OK |
| Tela bloqueada | OK | OK | **FALHA** | OK |

**Com permissoes FSI + overlay + push = Concedida (vc35):** sem mudanca.

---

## 5. Causa raiz consolidada (nao repetir as mesmas hipoteses)

### 5.1 Bypass do presenter nativo no push hibrido

Quando FCM entrega mensagem com **notification payload** (title/body no topo — fallback `panic_fallback`, `EXPO_REMINDER` fallback, ou push hibrido vc31):

- Android monta notificacao via **sistema**
- Delegate customizado / `PanicNotificationPresenter` **nao roda** (ou roda tarde demais)
- `PanicFullScreenIntent`, `setOngoing`, `ActivityOptions` API 34 **nao aplicam**
- Usuario ve notificacao ~2s e some (comportamento padrao FCM notification)

### 5.2 Foreground "funciona" por caminho errado

Auto-abrir em foreground vem de `addNotificationReceivedListener` em `_layout.tsx` (JS), **nao** de FSI nativo. Isso **mascara** falha em testes com app aberto.

### 5.3 Data-only sozinho falha em OEM

Push **somente** data-only (Planos C, F, vc32): entrega falha ou notificacao nao aparece — confirmado em campo varias vezes.

### 5.4 Push duplo nao garante path nativo

Plano G envia data-only + hibrido, mas o dispositivo/OEM pode **só** processar o hibrido visivel ao usuario. Se primary data-only nao acordar `onMessageReceived` a tempo, usuario nunca ve FSI nativo.

### 5.5 Overlay nao integrado ao launch

Modulo `OverlayPermission` abre Settings; Kotlin **nao usa** `canDrawOverlays()` em `launchAppForPanic` para forcar overlay sobre lock screen. Permissao concedida **nao altera** fluxo atual.

### 5.6 Permissoes FSI concedidas != FSI disparado

Mesmo com `NotificationManager.canUseFullScreenIntent() == true`, FSI so dispara se notificacao for criada **pelo app** com `fullScreenIntent` no `NotificationCompat.Builder`. Notificacao do **sistema** (path hibrido) nao usa nosso builder.

---

## 6. Validacoes tecnicas realizadas

| Validacao | Como | Resultado |
|-----------|------|-----------|
| FCM V1 Expo | Upload credencial + `test-expo-push.sh` | OK pos vc23 |
| Entrega push | `PanicNotificationLog` `EXPO_RESPONSE success=true` | OK vc33+ |
| Reenvio H | `EXPO_REMINDER` no DBeaver | OK |
| Reconhecimento | Som para; push ao dono pos read | OK vc26+ |
| FSI permissao | Tela vc35 badge Concedida | OK — **nao muda comportamento** |
| Typecheck mobile | `npx tsc --noEmit` vc35 | OK |
| Builds APK | vc26–vc35 gerados em `releases/mobile/apk/` | OK |

**Query util para retomada:**

```sql
SELECT receipt_details->>'pushKind' AS kind,
       success,
       created_at
FROM "PanicNotificationLog"
WHERE panic_event_id = '<UUID>'
ORDER BY created_at;
```

Esperado para FSI nativo funcionando: `primary` ou `reminder_primary` com entrega OK **e** auto-abrir observado — hoje entrega pode estar OK sem auto-abrir.

---

## 7. Artefatos e commits (a84399f → HEAD)

| Commit | Plano / descricao |
|--------|-------------------|
| `7301f1f` … `9bebd4b` | vc13–vc25 infra + FCM + canal v3 |
| `fbd019c` | A — vc26 |
| `bd476a6` | B — vc27 |
| `c3c2474` | C — vc28 |
| `e421f53` | D — vc30 |
| `759f5db` | E — vc31 |
| `a3c98ce` | F — vc32 |
| `13cf948` | G — vc33 |
| `67d2c44` | H — worker reenvio |
| `f4aa15f` | I — vc34 backend + nativo |
| `6d15080` | I — sync android nativo vc34 |
| `24e4a3b` | Permissoes alerta — vc35 |

**APKs de teste (nao versionados no git):** `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc26` … `vc35`.

---

## 8. O que NAO tentar de novo (armadilhas)

1. **So push hibrido** esperando sticky/FSI em `data` — sistema ignora.
2. **So push data-only** sem fallback — regressao entrega em varios OEMs (vc28, vc32).
3. **Prompt FSI/overlay** como solucao unica — **descartado** apos vc35 com todas permissoes OK.
4. **Pulsos headless locais** competindo com notif nativa — gera som fantasma (Plano A corrigiu parcialmente).
5. **Assumir foreground = background** — listener JS nao prova FSI nativo.
6. **Reenvio so hibrido** (H inicial) — reforca bypass do presenter; corrigido para duplo em I, mas auto-abrir ainda falha.

---

## 9. Hipoteses para retomada futura (nao executadas nesta rodada)

Ordem sugerida quando retomar item 2.1:

1. **Forcar entrega pelo path data-only:** garantir que `primary`/`reminder_primary` seja o unico push **visivel** ou que hibrido **nao** seja exibido (ex.: fallback silencioso, delay, ou remover notification payload do fallback).
2. **AlarmManager + Activity full-screen** independente de FCM notification channel (Plano alternativo — alarme nativo agendado no `onMessageReceived` do primary).
3. **Integrar overlay** em `launchAppForPanic` quando FSI bloqueado.
4. **Telemetria nativa:** log em arquivo/DeviceLog quando `onMessageReceived` roda vs quando so FCM sistema processa — confirmar qual pushKind chega no dispositivo.
5. **WAV longo / canal alarm** no mobile — mitigacao sonora separada do auto-abrir (pendente desde sessao 19/06).

---

## 10. Proximo item do plano / checklist

| Item | Status |
|------|--------|
| **2.1** App background contato | **[~] Parcial — NAO concluido** |
| Entrega push + reconhecimento manual | OK |
| Auto-abrir FSI background/morto/bloqueado | **Pendente — retomar depois** |
| Documentacao tentativa | **Este arquivo** |

**Item 2.1 permanece aberto.** Nao marcar como concluido ate validacao E2E de auto-abrir com app morto.

---

## 11. Referencias

- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md) — planos A–I detalhados
- [`SESSAO_2026-06-19_ENCERRAMENTO.md`](../../05-gestao-projeto/geral/SESSAO_2026-06-19_ENCERRAMENTO.md) — planos G/H
- [`ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`](../../05-gestao-projeto/mobile/ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md)
- Backend push: `apps/backend/src/notifications/emergency-expo-push.service.ts`
- Presenter nativo: `apps/mobile/plugins/android/PanicNotificationPresenter.kt`
- Permissoes UI: `apps/mobile/app/alert-permissions.tsx`
