# H1 — Firebase FCM para push com app morto (VitaGuard)

## Por que este passo e obrigatorio

Com app **morto**, o alarme depende do **FCM nativo** (notificacao + som na barra). O JS nao roda.
APKs locais sem `google-services.json` e plugin Gradle **nao registram FCM corretamente** no dispositivo.

**PostgreSQL/Prisma nao substitui Firebase aqui:** o banco guarda tokens e eventos; o Firebase FCM e apenas o canal de entrega push no Android (via Expo Push API). Ver `ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`.

## Pre-requisitos

- Conta Google / Firebase Console
- Acesso ao projeto Expo: conta [`prefeitura-municipal-de-franca`](https://expo.dev/accounts/prefeitura-municipal-de-franca) — slug `vitaguard-franca` (criar via `eas init`)
- Application identifier Android (Credentials): `br.gov.sp.franca.vitaguard` (nao e o slug nem o projectId Expo)
- Package Android VitaGuard: `br.gov.sp.franca.vitaguard`

## Passo 1 — Projeto Firebase + app Android

1. Abra [Firebase Console](https://console.firebase.google.com/).
2. Crie ou selecione o projeto (ex.: `vitaguard-panico`).
3. **Adicionar app** > Android.
4. Package name: `br.gov.sp.franca.vitaguard`
5. Baixe `google-services.json`.
6. Salve em: `apps/mobile/google-services.json`

```bash
cp ~/Downloads/google-services.json /home/wsl/projetos/Bot_Pan/apps/mobile/google-services.json
```

## Projeto Firebase atual (17/06/2026)

| Campo | Valor |
|-------|-------|
| `project_id` | `vitaguard-franca` |
| `project_number` (remetente) | `838125757351` |
| `package_name` | `br.gov.sp.franca.vitaguard` |
| Arquivo local | `apps/mobile/google-services.json` |

Projeto antigo `botao-do-panico-franca` / `com.botaopanico.mobile` — **descartado**.

## Passo 2 — Chave FCM V1 no Expo (servidor de push)

O backend envia via **Expo Push API**. O Expo precisa da chave FCM V1 para entregar no Android.

1. Firebase Console > Configuracoes do projeto > **Contas de servico**.
2. **Gerar nova chave privada** (JSON). Guarde em local seguro — **nao commitar**.
3. Expo: [expo.dev](https://expo.dev/accounts/prefeitura-municipal-de-franca) > projeto `vitaguard-franca` > **Credentials** > Android > application id **`br.gov.sp.franca.vitaguard`**.
4. Em **FCM V1 service account key**, faca upload do JSON da conta de servico.

Alternativa CLI (se `eas` instalado e logado):

```bash
cd apps/mobile
npx eas-cli credentials
# Android > production > Google Service Account > Upload FCM V1 key
```

## Bloqueio: politica da organizacao (`iam.disableServiceAccountKeyCreation`)

Se ao gerar a chave privada aparecer *"A criacao da chave da conta de servico esta desativada"*, a conta Google esta vinculada a uma **organizacao** (ex.: Prefeitura) que proibe chaves de conta de servico.

**O Expo exige o JSON FCM V1** — nao ha substituto so com `google-services.json`.

### Contexto Bot_Pan (sem equipe TI municipal)

Nao ha TI para liberar excecao de politica. O projeto `vitaguard-franca` criado com conta **@prefeitura / Workspace municipal** fica **bloqueado** para FCM V1.

**Caminho viavel:** recriar Firebase com **Gmail pessoal** que **nao** pertenca a org da Prefeitura (conta usada so para FCM/push).

### Passo a passo — Firebase fora da org (recomendado)

1. **Sair** da conta municipal no Firebase Console (ou use aba anonima).
2. Entrar com **Gmail pessoal** (ex.: `seu.nome@gmail.com`) — confirme que nao e Google Workspace da Prefeitura.
3. **Adicionar projeto** > nome ex.: `vitaguard-push` (pode ser outro; anote o `project_id`).
4. **Adicionar app Android** com package **`br.gov.sp.franca.vitaguard`** (exatamente igual ao APK).
5. Baixar **`google-services.json`** e substituir `apps/mobile/google-services.json`.
6. Firebase > Configuracoes > **Contas de servico** > **Gerar nova chave privada** (deve funcionar sem bloqueio).
7. Upload do JSON em expo.dev → Credentials → Android → `br.gov.sp.franca.vitaguard` → **FCM V1 service account key**.
8. `APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh` → build APK.

**Importante:**
- O app Android (`br.gov.sp.franca.vitaguard`) e o backend **nao mudam** — so o projeto Firebase que entrega push.
- Guarde o JSON FCM V1 em local seguro; **nao commitar**.
- `google-services.json` pode commitar (identificadores publicos).
- Anote qual Gmail administra o Firebase para nao perder acesso.

### Se a conta municipal for admin da org (raro)

So se **voce** tiver papel **Organization Policy Administrator** na org Google: Policies > `Disable service account key creation` > excecao no projeto. Sem esse papel, use o fluxo Gmail pessoal acima.

### Opcao descartada neste projeto

Projeto `vitaguard-franca` (remetente `838125757351`) na conta municipal — **nao gera FCM V1** enquanto a politica org existir e nao houver TI.

## Passo 3 — Validar e buildar APK

```bash
cd /home/wsl/projetos/Bot_Pan
APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./scripts/build-mobile-apk.sh vitaguard
```

O plugin `with-google-services.js` copia o JSON para `android/app/` e aplica o plugin Gradle no prebuild.

## Passo 4 — Teste E2E (app morto)

1. Instalar APK no celular contato.
2. Login como contato + conceder notificacoes.
3. Configuracoes Android > VitaGuard > **desativar otimizacao de bateria**.
4. Fechar app (swipe away).
5. Titular dispara **novo** panico.
6. Em ~30s: notificacao na barra + som?

## Diagnostico se falhar

| Sintoma | Verificar |
|---------|-----------|
| Nada na barra | `PanicNotificationLog` no backend; token Expo do contato; FCM V1 no Expo |
| Notificacao sem som | Canal `emergency-alerts-v3` em Ajustes > Notificacoes do app |
| Erro no build | `./scripts/verify-fcm-setup.sh` |
| `Unable to retrieve the FCM server key` em `EXPO_RESPONSE` | **Upload FCM V1 pendente no Expo** — ver [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md) |

### Erro confirmado em producao (19/06/2026)

Consulta DBeaver em `PanicNotificationLog`:

```
EXPO_RESPONSE | success=false | ERROR
Unable to retrieve the FCM server key for the recipient's app...
```

Detalhes: [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)

**Correcao:** Parte A + B do guia passo a passo (Firebase JSON conta de servico → upload Expo Credentials). **Nao exige novo APK** se o Firebase continuar `vitaguard-franca`.

```bash
adb logcat | grep -iE 'fcm|firebase|expo.modules.notifications'
```

## Arquivos do repo

| Arquivo | Funcao |
|---------|--------|
| `apps/mobile/google-services.json` | Credencial publica do app Android (commitar OK) |
| `apps/mobile/google-services.json.example` | Modelo |
| `apps/mobile/plugins/with-google-services.js` | Plugin prebuild Gradle |
| `scripts/verify-fcm-setup.sh` | Validacao antes do build |

## Referencias

- [**Guia completo Firebase + Expo + FCM (06-guias-rapidos)**](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md)
- [Expo — FCM credentials](https://docs.expo.dev/push-notifications/fcm-credentials/)
- `docs/05-gestao-projeto/mobile/RASTREIO_ALARM_BACKGROUND_2026-06-16.md`
