# Guia completo — Firebase, Expo, FCM e push de emergencia (VitaGuard)

> **Publico:** desenvolvedores que configuram push Android do zero ou retomam o item 2.1 (alarme background).  
> **Escopo:** Firebase Console, Google Cloud Console, Expo (EAS/Credentials), arquivos do repo, fluxo backend → dispositivo.  
> **Nao substitui:** [`FCM_FIREBASE_H1_SETUP.md`](../03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md) (setup H1) e [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md) (correcao FCM V1).

---

## 1. O que este guia resolve

Este documento explica **de ponta a ponta**:

1. Como criar e configurar o **projeto Firebase** e o app Android.
2. Diferenca entre **`google-services.json`** (app) e **`firebase-adminsdk-*.json`** (servidor/Expo).
3. Papel do **Google Cloud Console** (APIs, conta de servico, politicas de org).
4. Papel do **Expo** (`projectId`, Credentials FCM V1, Expo Push Token).
5. **Expo Go vs APK/release** — quando push FCM funciona de verdade.
6. Onde cada arquivo fica no **Bot_Pan** e como o **codigo** usa cada peca.
7. Como **validar** entrega (`test-expo-push.sh`, DBeaver, logcat).

---

## 2. Visao geral — quem fala com quem

### 2.1 Mapa de plataformas

```mermaid
flowchart TB
  subgraph Dev["Ambiente de desenvolvimento"]
    REPO["Repo Bot_Pan<br/>apps/mobile + apps/backend"]
    BUILD["Build APK<br/>./scripts/build-mobile-apk.sh"]
  end

  subgraph Google["Google"]
    FC["Firebase Console<br/>vitaguard-franca"]
    GCP["Google Cloud Console<br/>mesmo project_id"]
    FCM["FCM<br/>Firebase Cloud Messaging"]
  end

  subgraph ExpoCloud["Expo"]
    EXPO_PROJ["Projeto vitaguard-franca<br/>projectId UUID"]
    EXPO_CRED["Credentials Android<br/>FCM V1 service account key"]
    EXPO_API["Expo Push API<br/>exp.host/--/api/v2/push/send"]
  end

  subgraph Runtime["Producao / teste"]
    BE["Backend NestJS<br/>EmergencyExpoPushService"]
    PG["PostgreSQL<br/>DeviceToken + PanicNotificationLog"]
    APK["APK VitaGuard<br/>google-services.json embarcado"]
    DEV["Dispositivo Android<br/>ExponentPushToken[...]"]
  end

  REPO --> BUILD --> APK
  FC -->|"google-services.json"| REPO
  FC -->|"adminsdk JSON (secreto)"| EXPO_CRED
  GCP --> FC
  BE --> EXPO_API
  EXPO_API --> EXPO_CRED
  EXPO_CRED --> FCM
  FCM --> DEV
  APK --> DEV
  DEV -->|"register token"| BE
  BE --> PG
  EXPO_API --> PG
```

### 2.2 Fluxo de uma notificacao de panico

```mermaid
sequenceDiagram
  participant T as Titular (app)
  participant BE as Backend Bot_Pan
  participant DB as PostgreSQL
  participant EP as Expo Push API
  participant FCM as Google FCM
  participant C as Contato (APK)

  T->>BE: POST disparo panico
  BE->>DB: Busca DeviceToken do contato
  BE->>EP: POST push (primary data-only + fallback hibrido)
  EP->>DB: (async) receipt via worker
  EP->>FCM: Entrega usando FCM V1 key (Expo Credentials)
  FCM->>C: Notificacao + data payload
  Note over C: App morto: so FCM nativo acorda<br/>JS nao roda ate abrir app
  C->>BE: Reconhecimento / read receipt
```

### 2.3 Dois JSON — nunca confundir

| Arquivo | Quem usa | Onde fica | Commitar? | Funcao |
|---------|----------|-----------|-----------|--------|
| **`google-services.json`** | **App Android** (Gradle/FCM client) | `apps/mobile/google-services.json` → copiado para `android/app/` no prebuild | **Sim** (identificadores publicos) | Registra o APK no projeto Firebase; API key do cliente; `project_id`, `mobilesdk_app_id` |
| **`vitaguard-franca-firebase-adminsdk-*.json`** | **Servidor Expo** (FCM HTTP v1) | `~/.secrets/bot_pan/` ou pasta segura local | **NUNCA** | Conta de servico com permissao de enviar push via FCM em nome do projeto |

**Erro classico:** colocar so `google-services.json` no APK e achar que push no servidor ja funciona. O backend **nao** fala direto com FCM — usa **Expo Push API**, e a Expo precisa do **adminsdk JSON** em Credentials.

---

## 3. IDs oficiais do projeto Bot_Pan (referencia)

| Conceito | Valor | Onde aparece no codigo |
|----------|-------|------------------------|
| Conta Expo (owner) | `prefeitura-municipal-de-franca` | `app.config.js` → `owner` |
| Slug Expo | `vitaguard-franca` | `app.config.js` → `slug` |
| **Project ID Expo** (UUID) | `044995e1-3423-4bff-8468-a3df58398dc1` | `app.config.js` → `extra.eas.projectId` |
| Package Android (vitaguard) | `br.gov.sp.franca.vitaguard` | `app.config.js` → `android.package` |
| Firebase `project_id` | `vitaguard-franca` | `google-services.json` |
| Firebase `project_number` | `838125757351` | `google-services.json` → remetente FCM |
| Variante build padrao alarme | `vitaguard` | `APP_VARIANT=vitaguard` nos scripts |
| Canal Android emergencia | `emergency-alerts-v3` | `app.config.js` plugin `expo-notifications` |

**Links uteis:**

- Expo Credentials: https://expo.dev/accounts/prefeitura-municipal-de-franca/projects/vitaguard-franca/credentials
- Firebase: https://console.firebase.google.com/project/vitaguard-franca
- Google Cloud (mesmo projeto): https://console.cloud.google.com/home/dashboard?project=vitaguard-franca

---

## 4. Expo Go vs Development Build vs APK release

### 4.1 Tabela comparativa

| Modo | FCM nativo | `google-services.json` | Push com app morto | Uso no Bot_Pan |
|------|------------|------------------------|-------------------|----------------|
| **Expo Go** | Limitado / nao confiavel para FCM custom | Nao embarcado no mesmo fluxo | **Nao usar para validar alarme** | Apenas UI/logica JS rapida |
| **Dev Client** (`eas build --profile development`) | Sim, com prebuild | Sim | Testavel | Desenvolvimento nativo |
| **APK release local** (`build-mobile-apk.sh`) | Sim | Sim | **Obrigatorio para item 2.1** | Testes de campo vc25+ |
| **AAB Play Store** (`eas build --profile production`) | Sim | Sim | Producao | Distribuicao oficial |

### 4.2 Por que Expo Go nao serve para alarme background

1. O **Expo Go** e um app generico; o `projectId` e credenciais FCM nao sao os mesmos do APK `br.gov.sp.franca.vitaguard`.
2. Plugins nativos do VitaGuard (`with-panic-lockscreen-fsi`, `with-google-services`) **nao existem** no Go.
3. Com app **morto**, o codigo Kotlin (`PanicNotificationPresenter`, FSI) **nao esta presente** no Go.

**Regra operacional:** qualquer teste de push/FCM/alarme → **APK vitaguard** buildado apos prebuild.

---

## 5. Etapa 0 — Pre-requisitos locais

### 5.1 Ferramentas

```bash
# Node 18+ (monorepo)
node -v

# Java 17 (build Android)
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64

# EAS CLI (opcional, para Credentials)
cd apps/mobile && npx eas-cli whoami
```

### 5.2 Contas e acessos

| Conta | Necessario para |
|-------|-----------------|
| Firebase / Google | Criar projeto, baixar JSONs |
| Expo `prefeitura-municipal-de-franca` | Upload FCM V1, `projectId` |
| Backend deploy | Disparar panico real |

### 5.3 Politica de org Google (bloqueio comum)

Se ao gerar chave privada aparecer:

> *A criacao da chave da conta de servico esta desativada* (`iam.disableServiceAccountKeyCreation`)

A conta esta em **Google Workspace** com politica da Prefeitura. **Solucoes:**

1. **Excecao na org** (requer TI / Organization Policy Administrator), ou  
2. **Projeto Firebase em Gmail pessoal** fora da org — ver [secao 10](#10-plano-b--firebase-fora-da-organizacao).

---

## 6. Etapa 1 — Firebase Console (projeto + app Android)

### Passo 1.1 — Criar ou abrir projeto

1. Acesse https://console.firebase.google.com/
2. **Adicionar projeto** ou selecione **`vitaguard-franca`**
3. Anote:
   - **ID do projeto** → `project_id` (ex.: `vitaguard-franca`)
   - **Numero do projeto** → `project_number` (ex.: `838125757351`)

### Passo 1.2 — Registrar app Android

1. Painel do projeto → **Adicionar app** → **Android**
2. **Nome do pacote Android:** `br.gov.sp.franca.vitaguard`  
   - Deve ser **identico** a `app.config.js` (`APP_VARIANT=vitaguard`)
3. Apelido opcional: `VitaGuard`
4. **SHA-1** (opcional no Firebase basico; **obrigatorio** para Play/App Links avancados):
   - Debug: `keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android`
   - Release: keystore do projeto (`apps/mobile/android/keystore.properties` — nao commitar)
5. Clique **Registrar app**
6. Baixe **`google-services.json`**

### Passo 1.3 — Colocar no repositorio

```bash
cp ~/Downloads/google-services.json /home/wsl/projetos/Bot_Pan/apps/mobile/google-services.json
```

Compare com o modelo:

```bash
diff apps/mobile/google-services.json.example apps/mobile/google-services.json
```

Campos criticos no JSON:

```json
{
  "project_info": {
    "project_number": "838125757351",
    "project_id": "vitaguard-franca"
  },
  "client": [{
    "client_info": {
      "mobilesdk_app_id": "1:838125757351:android:xxxxxxxx",
      "android_client_info": {
        "package_name": "br.gov.sp.franca.vitaguard"
      }
    },
    "api_key": [{ "current_key": "AIzaSy..." }]
  }]
}
```

### Passo 1.4 — Ativar Cloud Messaging

1. Firebase → **Engajamento** → **Messaging** (ou Cloud Messaging)
2. Confirme que o produto esta ativo (projeto novo ja vem habilitado)

No **Google Cloud Console** (mesmo `project_id`):

1. https://console.cloud.google.com/apis/library?project=vitaguard-franca
2. Busque **Firebase Cloud Messaging API** → **Ativar**
3. (Legado descontinuado) **Cloud Messaging API (Legacy)** — nao usar; Expo usa **FCM v1**

---

## 7. Etapa 2 — Conta de servico (adminsdk JSON)

### Passo 2.1 — Gerar no Firebase

1. Firebase → **Configuracoes do projeto** (engrenagem)
2. Aba **Contas de servico**
3. **Gerar nova chave privada** → confirma download  
   Arquivo tipico: `vitaguard-franca-firebase-adminsdk-fbsvc-xxxxxxxx.json`

### Passo 2.2 — Armazenar com seguranca

```bash
mkdir -p ~/.secrets/bot_pan
mv ~/Downloads/vitaguard-franca-firebase-adminsdk-*.json \
  ~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json
chmod 600 ~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json
```

### Passo 2.3 — O que tem dentro (didatico)

```json
{
  "type": "service_account",
  "project_id": "vitaguard-franca",
  "private_key_id": "...",
  "private_key": "-----BEGIN PRIVATE KEY-----\n...",
  "client_email": "firebase-adminsdk-fbsvc@vitaguard-franca.iam.gserviceaccount.com",
  "client_id": "...",
  "auth_uri": "https://accounts.google.com/o/oauth2/auth",
  "token_uri": "https://oauth2.googleapis.com/token",
  ...
}
```

| Campo | Significado |
|-------|-------------|
| `project_id` | Deve bater com `google-services.json` |
| `client_email` | Identidade que a Expo usa para chamar FCM v1 |
| `private_key` | Segredo — vazamento = push fraudulento possivel |

### Passo 2.4 — `.gitignore` do repo

O repositorio ja ignora:

```
*-firebase-adminsdk-*.json
```

**Nunca** adicionar adminsdk ao Git, Slack ou e-mail.

---

## 8. Etapa 3 — Expo (Credentials FCM V1)

### Passo 3.1 — Confirmar projeto Expo

1. https://expo.dev → login
2. Conta: **`prefeitura-municipal-de-franca`**
3. Projeto: **`vitaguard-franca`**
4. Em **Project settings**, confirme **Project ID** = `044995e1-3423-4bff-8468-a3df58398dc1`  
   (deve coincidir com `apps/mobile/app.config.js` → `extra.eas.projectId`)

Se o UUID divergir, o app gera **ExponentPushToken** invalido ou de outro projeto.

### Passo 3.2 — Upload FCM V1 (painel web)

1. **Credentials** → **Android**
2. Application identifier: **`br.gov.sp.franca.vitaguard`**  
   (nao confundir com slug `vitaguard-franca`)
3. Secao **FCM V1 service account key** / **Google Service Account Key**
4. **Upload** → selecione `~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json`
5. Checklist visual:
   - [ ] Status **Configured** (nao "Not configured")
   - [ ] Mesmo Firebase `project_id` do APK

URL direta:

https://expo.dev/accounts/prefeitura-municipal-de-franca/projects/vitaguard-franca/credentials/android/br.gov.sp.franca.vitaguard

### Passo 3.3 — Upload via EAS CLI (alternativa)

```bash
cd /home/wsl/projetos/Bot_Pan/apps/mobile
npx eas-cli login
npx eas-cli whoami
# Deve listar prefeitura-municipal-de-franca

npx eas-cli credentials
# Android > production > br.gov.sp.franca.vitaguard
# Google Service Account > Upload a Google Service Account Key
```

### Passo 3.4 — Relacao Expo Push Token ↔ projectId

No app, o token so e obtido se `projectId` existir:

```30:41:apps/mobile/lib/push-notifications.ts
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId) {
      console.warn('[Push] extra.eas.projectId ausente; token Expo nao registrado');
      return false;
    }

    const expoPushToken = await Notifications.getExpoPushTokenAsync({
      projectId,
    }).catch((error) => {
```

Formato esperado no banco: `ExponentPushToken[xxxxxxxxxxxxxx]`

---

## 9. Etapa 4 — Arquivos e pastas no projeto Bot_Pan

### 9.1 Mapa de diretorios

```text
Bot_Pan/
├── apps/
│   ├── mobile/
│   │   ├── app.config.js              # slug, package, projectId, plugins, googleServicesFile
│   │   ├── eas.json                   # profiles build EAS
│   │   ├── google-services.json       # Firebase app (COMMITAR)
│   │   ├── google-services.json.example
│   │   ├── plugins/
│   │   │   ├── with-google-services.js       # copia JSON + Gradle plugin
│   │   │   ├── with-panic-lockscreen-fsi.js    # FCM delegate + Kotlin FSI
│   │   │   └── android/
│   │   │       ├── PanicNotificationPresenter.kt
│   │   │       ├── PanicFullScreenIntent.kt
│   │   │       └── OverlayPermissionModule.kt
│   │   ├── lib/
│   │   │   ├── push-notifications.ts  # getExpoPushToken + POST backend
│   │   │   ├── alert-permissions.ts   # FSI, overlay, GPS, mic
│   │   │   └── register-panic-background.ts
│   │   └── android/                   # gerado/sync prebuild
│   │       └── app/
│   │           ├── google-services.json   # copia do prebuild
│   │           └── build.gradle           # versionCode, applicationId
│   └── backend/
│       └── src/notifications/
│           ├── emergency-expo-push.service.ts  # Expo Push API
│           └── panic-push-reminder.worker.ts   # reenvios
├── scripts/
│   ├── verify-fcm-setup.sh            # valida JSON antes do build
│   ├── test-expo-push.sh              # push teste direto Expo
│   └── build-mobile-apk.sh            # release vitaguard
└── docs/
    ├── 03-compilacao/mobile/          # setup tecnico H1
    └── 06-guias-rapidos/              # este guia
```

### 9.2 Plugin `with-google-services.js` — o que faz

```mermaid
flowchart LR
  A["apps/mobile/google-services.json"] --> B["prebuild / expo run:android"]
  B --> C["android/app/google-services.json"]
  B --> D["build.gradle<br/>classpath google-services"]
  B --> E["app/build.gradle<br/>apply plugin google-services"]
  C --> F["APK release"]
  E --> F
```

Se o arquivo fonte faltar, o build **falha** com mensagem H1 explicita.

### 9.3 Configuracao Expo (`app.config.js`)

Trechos essenciais:

| Chave | Valor vitaguard | Efeito |
|-------|-----------------|--------|
| `android.package` | `br.gov.sp.franca.vitaguard` | Deve = Firebase package |
| `android.googleServicesFile` | `./google-services.json` | Entrada do plugin |
| `extra.eas.projectId` | UUID Expo | Token push |
| `plugins` | `with-google-services`, `expo-notifications`, `with-panic-lockscreen-fsi` | FCM + canal + FSI nativo |
| `owner` | `prefeitura-municipal-de-franca` | Conta EAS |

### 9.4 Backend — envio via Expo (nao FCM direto)

O backend **nao** usa `firebase-admin` nem adminsdk localmente. Fluxo:

```mermaid
flowchart LR
  BE["EmergencyExpoPushService"] --> API["https://exp.host/--/api/v2/push/send"]
  API --> EXPO["Expo servers"]
  EXPO --> FCM["FCM v1<br/>usa adminsdk em Credentials"]
  FCM --> PHONE["Android"]
```

Push duplo (Plano G/I) — dois payloads por contato:

| pushKind | Tipo | Objetivo |
|----------|------|----------|
| `primary` | data-only | Acordar `onMessageReceived` → presenter nativo |
| `fallback` | hibrido (title/body) | Garantir algo na bandeja se OEM ignorar data-only |

Arquivo: `apps/backend/src/notifications/emergency-expo-push.service.ts`

---

## 10. Plano B — Firebase fora da organizacao

Use se **nao** conseguir gerar adminsdk no projeto municipal.

1. Gmail **pessoal** (fora Workspace Prefeitura) → novo projeto Firebase
2. App Android com **mesmo** package `br.gov.sp.franca.vitaguard`
3. Substituir `apps/mobile/google-services.json`
4. Gerar adminsdk → upload Expo Credentials
5. **Rebuild APK obrigatorio** (JSON embarcado mudou):

```bash
cd /home/wsl/projetos/Bot_Pan
APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh
./scripts/build-mobile-apk.sh vitaguard
```

6. Reinstalar APK em todos os dispositivos de teste

---

## 11. Etapa 5 — Build, instalacao e registro de token

### Passo 5.1 — Validar FCM antes do build

```bash
cd /home/wsl/projetos/Bot_Pan
APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh
```

Saida esperada:

```text
OK H1: google-services.json valido para br.gov.sp.franca.vitaguard (project: vitaguard-franca)
```

### Passo 5.2 — Build APK

```bash
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./scripts/build-mobile-apk.sh vitaguard
```

APK em: `releases/mobile/apk/bot_pan_vitaguard_v2.09_vcXX_*.apk`

### Passo 5.3 — Instalar no dispositivo

Ver [`mobile/APK_RELEASE_USB_ADB.md`](mobile/APK_RELEASE_USB_ADB.md).

### Passo 5.4 — Primeiro login do contato

Sequencia no app:

1. Login como **contato**
2. Aceitar **notificacoes push**
3. (Android 14+) Configurar **FSI** e **overlay** em Perfil → **Gerenciar permissoes de alerta**
4. App chama `registerPushTokenIfPossible` → POST `/device-tokens`

Confirmar no banco:

```sql
SELECT owner_id, LEFT(token, 50) AS token, platform, updated_at
FROM "DeviceToken"
WHERE owner_type = 'USER'
ORDER BY updated_at DESC;
```

Token deve comecar com `ExponentPushToken[` ou `ExpoPushToken[`.

---

## 12. Etapa 6 — Validacao de entrega push

### Passo 6.1 — Teste direto (sem panico real)

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/test-expo-push.sh 'ExponentPushToken[COLE_AQUI]'
```

**Antes:** app **morto** (swipe away), notificacoes permitidas.

**Sucesso:**

```json
{ "data": [{ "status": "ok", "id": "..." }] }
```

**Falha classica:**

```text
Unable to retrieve the FCM server key for the recipient's app...
```

→ Repetir [Etapa 3](#etapa-3--expo-credentials-fcm-v1) (upload adminsdk na conta/projeto corretos).

### Passo 6.2 — Panico real + DBeaver

```sql
SELECT attempt_type,
       receipt_details->>'pushKind' AS push_kind,
       success,
       receipt_status,
       error,
       created_at
FROM "PanicNotificationLog"
WHERE panic_event_id = (
  SELECT id FROM "PanicEvent" ORDER BY created_at DESC LIMIT 1
)
ORDER BY created_at;
```

| Campo | Valor esperado (entrega OK) |
|-------|----------------------------|
| `attempt_type` | `EXPO_RESPONSE` |
| `success` | `true` |
| `receipt_status` | `ok` (apos ~30s) |
| `error` | `NULL` |

### Passo 6.3 — Logcat (diagnostico nativo)

```bash
adb logcat | grep -iE 'fcm|firebase|expo.modules.notifications|PanicNotification'
```

---

## 13. Modulos nativos Android (pos-FCM)

Apos FCM entregar, estes modulos Kotlin processam o alerta:

```mermaid
flowchart TB
  FCM["FCM entrega mensagem"] --> DEL{"Payload tipo?"}
  DEL -->|"data-only primary"| OR["FirebaseMessagingDelegate<br/>onMessageReceived"]
  DEL -->|"hibrido fallback"| SYS["Notificacao sistema Android<br/>presenter NAO roda"]
  OR --> PRES["PanicNotificationPresenter"]
  PRES --> FSI["PanicFullScreenIntent"]
  PRES --> ACT["launchAppForPanic"]
  SYS --> USER["Usuario ve notif ~2s<br/>toque abre app"]
  ACT --> APP["MainActivity + modal JS"]
```

Arquivos fonte: `apps/mobile/plugins/android/` (copiados para `android/app/...` no prebuild).

**Limitacao conhecida (item 2.1):** auto-abrir com app morto ainda falha mesmo com FSI/overlay OK — ver [`TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md`](../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md).

---

## 14. Checklist completo (do zero ao push OK)

### Firebase + Google Cloud

- [ ] Projeto Firebase criado; `project_id` anotado
- [ ] App Android `br.gov.sp.franca.vitaguard` registrado
- [ ] `google-services.json` em `apps/mobile/`
- [ ] Firebase Cloud Messaging API ativa no Google Cloud
- [ ] Chave adminsdk gerada e guardada fora do Git

### Expo

- [ ] Login na conta `prefeitura-municipal-de-franca`
- [ ] `projectId` UUID alinhado com `app.config.js`
- [ ] FCM V1 uploaded em Credentials → `br.gov.sp.franca.vitaguard`

### Build + dispositivo

- [ ] `verify-fcm-setup.sh` OK
- [ ] APK vitaguard buildado e instalado (nao Expo Go)
- [ ] Contato logado; token em `DeviceToken`
- [ ] Permissoes: push, FSI (Android 14+), bateria sem restricao agressiva

### Validacao

- [ ] `test-expo-push.sh` → `status: ok`
- [ ] Panico real → `EXPO_RESPONSE success=true`
- [ ] Notificacao na barra com app morto

---

## 15. Troubleshooting rapido

| Sintoma | Causa provavel | Acao |
|---------|----------------|------|
| `Unable to retrieve the FCM server key` | FCM V1 nao no Expo | Upload adminsdk [Etapa 3](#etapa-3--expo-credentials-fcm-v1) |
| `InvalidCredentials` no receipt | adminsdk de **outro** Firebase | Alinhar project_id JSON app + Expo + adminsdk |
| `DeviceNotRegistered` | Token antigo | Desinstalar, reinstalar, relogin |
| `contact_user_without_device_token` | Contato sem login/notif | Relogin + permissao push |
| Build falha H1 | `google-services.json` ausente | [Etapa 1.3](#passo-13--colocar-no-repositorio) |
| Package mismatch | Variante errada | `APP_VARIANT=vitaguard` + package no Firebase |
| Push OK foreground, morto falha | Expo Go ou falta APK nativo | Usar APK release; ver secao 4 |
| Politica org bloqueia chave | Workspace municipal | [Plano B](#10-plano-b--firebase-fora-da-organizacao) |
| Notif some ~2s | Path hibrido sistema | Problema item 2.1 — nao e config FCM |

---

## 16. O que commitar vs o que nunca commitar

| Artefato | Commit? | Motivo |
|----------|---------|--------|
| `apps/mobile/google-services.json` | Sim | Publico; necessario para build reproduzivel |
| `google-services.json.example` | Sim | Modelo |
| `*-firebase-adminsdk-*.json` | **Nao** | Chave privada servidor |
| `google-services2.json` (backup local) | **Nao** | Duplicata/confusao |
| `apps/mobile/android/keystore.properties` | **Nao** | Segredo assinatura |
| APKs em `releases/mobile/apk/` | Opcional | Binarios grandes; politica do time |

---

## 17. Referencias cruzadas

| Documento | Conteudo |
|-----------|----------|
| [`FCM_FIREBASE_H1_SETUP.md`](../03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md) | Setup H1 resumido |
| [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md) | Correcao erro FCM V1 |
| [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md) | Planos A–I alarme |
| [`TENTATIVA_2026-06-22_...`](../03-compilacao/problemas-e-solucoes/TENTATIVA_2026-06-22_MOBILE_ALARM_BACKGROUND_FSI_PLANOS_A_I_VC35.md) | Falha auto-abrir pos-permissoes |
| [Expo — FCM credentials](https://docs.expo.dev/push-notifications/fcm-credentials/) | Documentacao oficial |
| [Expo — Push notifications setup](https://docs.expo.dev/push-notifications/push-notifications-setup/) | Setup geral |
| [FCM Android receive](https://firebase.google.com/docs/cloud-messaging/android/receive) | Tabela notification vs data |

---

## 18. Glossario

| Termo | Significado |
|-------|-------------|
| **FCM** | Firebase Cloud Messaging — servico Google de push |
| **FCM v1** | API HTTP moderna (substitui server key legada) |
| **Expo Push Token** | Identificador `ExponentPushToken[...]` mapeado pelo Expo para FCM |
| **Expo Push API** | Endpoint `exp.host` usado pelo backend |
| **data-only push** | Sem `title`/`body` no topo; payload so em `data` |
| **push hibrido** | Com `title`/`body`; Android monta notif do sistema |
| **FSI** | Full Screen Intent — abrir UI em tela cheia (Android 14+ permissao) |
| **prebuild** | Geracao da pasta `android/` a partir de `app.config.js` + plugins |
| **APP_VARIANT** | `vitaguard` \| `paralelo` \| `mainline` — muda package Android |
