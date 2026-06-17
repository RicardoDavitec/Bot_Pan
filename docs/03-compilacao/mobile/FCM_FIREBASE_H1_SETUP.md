# H1 — Firebase FCM para push com app morto (VitaGuard)

## Por que este passo e obrigatorio

Com app **morto**, o alarme depende do **FCM nativo** (notificacao + som na barra). O JS nao roda.
APKs locais sem `google-services.json` e plugin Gradle **nao registram FCM corretamente** no dispositivo.

**PostgreSQL/Prisma nao substitui Firebase aqui:** o banco guarda tokens e eventos; o Firebase FCM e apenas o canal de entrega push no Android (via Expo Push API). Ver `ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`.

## Pre-requisitos

- Conta Google / Firebase Console
- Acesso ao projeto Expo: `leandroborgesbr` / `c521579c-606b-4c25-a17c-e8ec43e8ff03`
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

## Passo 2 — Chave FCM V1 no Expo (servidor de push)

O backend envia via **Expo Push API**. O Expo precisa da chave FCM V1 para entregar no Android.

1. Firebase Console > Configuracoes do projeto > **Contas de servico**.
2. **Gerar nova chave privada** (JSON). Guarde em local seguro — **nao commitar**.
3. Expo: [expo.dev](https://expo.dev) > projeto `botao-do-panico` > **Credentials** > Android > `br.gov.sp.franca.vitaguard`.
4. Em **FCM V1 service account key**, faca upload do JSON da conta de servico.

Alternativa CLI (se `eas` instalado e logado):

```bash
cd apps/mobile
npx eas-cli credentials
# Android > production > Google Service Account > Upload FCM V1 key
```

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
| Notificacao sem som | Canal `emergency-alerts-v2` em Ajustes > Notificacoes do app |
| Erro no build | `./scripts/verify-fcm-setup.sh` |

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

- [Expo — FCM credentials](https://docs.expo.dev/push-notifications/fcm-credentials/)
- `docs/05-gestao-projeto/mobile/RASTREIO_ALARM_BACKGROUND_2026-06-16.md`
