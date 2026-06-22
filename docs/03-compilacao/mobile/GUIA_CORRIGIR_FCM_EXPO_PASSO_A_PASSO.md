# Guia passo a passo — corrigir FCM no Expo (VitaGuard)

## Resultado esperado

Apos concluir este guia, a linha `EXPO_RESPONSE` em `PanicNotificationLog` deve ficar:

- `success = true`
- `receipt_status = ok` (apos ~30s, worker de receipts)
- Push aparece na barra do Android com app **morto** (swipe away)

## Erro confirmado no projeto (19/06/2026)

```
Unable to retrieve the FCM server key for the recipient's app.
Make sure you have provided a server key as directed by the Expo FCM documentation.
```

Significa: **falta upload da chave FCM V1** no painel Expo (nao basta `google-services.json` no APK).

---

## Referencia rapida — IDs do projeto

| Item | Valor |
|------|-------|
| Conta Expo | `prefeitura-municipal-de-franca` |
| Slug Expo | `vitaguard-franca` |
| Project ID Expo | `044995e1-3423-4bff-8468-a3df58398dc1` |
| Package Android | `br.gov.sp.franca.vitaguard` |
| Firebase project_id | `vitaguard-franca` |
| Firebase project_number | `838125757351` |
| `google-services.json` | `apps/mobile/google-services.json` |

Links diretos:

- Expo Credentials: https://expo.dev/accounts/prefeitura-municipal-de-franca/projects/vitaguard-franca/credentials
- Firebase Console: https://console.firebase.google.com/project/vitaguard-franca

---

## Parte A — Gerar chave FCM V1 no Firebase

### A1. Abrir o projeto correto

1. Acesse [Firebase Console](https://console.firebase.google.com/).
2. Selecione o projeto **`vitaguard-franca`** (nao use projetos antigos como `botao-do-panico-franca`).
3. Confirme em **Configuracoes do projeto** > **Geral**:
   - ID do projeto: `vitaguard-franca`
   - Numero do remetente: `838125757351`

### A2. Confirmar app Android registrado

Em **Configuracoes** > **Geral** > **Seus apps**:

- Deve existir app Android com package **`br.gov.sp.franca.vitaguard`**
- Se nao existir: **Adicionar app** > Android > package `br.gov.sp.franca.vitaguard` > baixar JSON (opcional se ja temos o arquivo local correto)

### A3. Gerar chave da conta de servico

1. **Configuracoes do projeto** (engrenagem) > aba **Contas de servico**.
2. Clique em **Gerar nova chave privada** (ou **Generate new private key**).
3. Confirme o download de um arquivo JSON (ex.: `vitaguard-franca-firebase-adminsdk-xxxxx.json`).

**Guarde o JSON em local seguro — NUNCA commitar no Git.**

Sugestao no WSL:

```bash
mkdir -p ~/.secrets/bot_pan
mv ~/Downloads/vitaguard-franca-firebase-adminsdk-*.json ~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json
chmod 600 ~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json
```

### A4. Se aparecer bloqueio de politica da organizacao

Mensagem tipica: *"A criacao da chave da conta de servico esta desativada"* (`iam.disableServiceAccountKeyCreation`).

**Opcao 1 — Conta municipal com permissao de org admin:** desativar a politica ou criar excecao no projeto `vitaguard-franca`.

**Opcao 2 — Gmail pessoal (fora da org Prefeitura):** seguir secao "Plano B" no final deste guia.

---

## Parte B — Upload da chave no Expo

### B1. Entrar na conta Expo correta

1. Acesse https://expo.dev e faca login.
2. No canto superior, selecione a conta **`prefeitura-municipal-de-franca`** (nao `ricardodavitec` ou contas pessoais antigas).
3. Abra o projeto **`vitaguard-franca`**.

Se nao tiver acesso a essa conta, peca convite ao owner do projeto Expo municipal.

### B2. Navegar ate Credentials Android

1. Menu lateral: **Credentials** (ou **Project settings** > **Credentials**).
2. Plataforma: **Android**.
3. Application identifier: **`br.gov.sp.franca.vitaguard`**.

URL direta:

https://expo.dev/accounts/prefeitura-municipal-de-franca/projects/vitaguard-franca/credentials/android/br.gov.sp.franca.vitaguard

### B3. Fazer upload da FCM V1 service account key

1. Localize a secao **Google Service Account Key** ou **FCM V1 service account key**.
2. Clique em **Upload**, **Add**, **Update** ou **Replace** (rotulo varia).
3. Selecione o JSON baixado na Parte A (conta de servico do **`vitaguard-franca`**).
4. Salve / confirme.

**Checklist visual apos upload:**

- [ ] Secao FCM V1 mostra chave configurada (nao "Not configured" / vazio)
- [ ] Application ID continua `br.gov.sp.franca.vitaguard`
- [ ] Nao confundir com slug `vitaguard-franca` — sao coisas diferentes

### B4. Alternativa via CLI (EAS)

Requer login na conta **`prefeitura-municipal-de-franca`**:

```bash
cd /home/wsl/projetos/Bot_Pan/apps/mobile
npx eas-cli login
npx eas-cli whoami
# Deve listar prefeitura-municipal-de-franca nas accounts

npx eas-cli credentials
# Selecionar: Android > production > br.gov.sp.franca.vitaguard
# Google Service Account > Upload a Google Service Account Key
# Apontar para ~/.secrets/bot_pan/fcm-v1-vitaguard-franca.json
```

---

## Parte C — Validar (sem rebuild de APK)

Se voce **nao trocou** o projeto Firebase (continua `vitaguard-franca`), **nao precisa** gerar novo APK — a correcao e no servidor Expo.

### C1. Teste direto Expo Push

Com o token do contato que ja existe no banco (`ExponentPushToken[Re4T4DF-hrhtyfZIoTBy0E]` ou o atual apos relogin):

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/test-expo-push.sh 'ExponentPushToken[COLE_AQUI]'
```

**Antes de enviar:**

1. Celular contato: app **fechado** (swipe away na lista de apps recentes).
2. Notificacoes permitidas para VitaGuard.
3. Opcional: desativar otimizacao de bateria para VitaGuard.

**Resultado esperado em ~30s:**

- Notificacao na barra: "Alerta de panico — Teste push VitaGuard..."
- Resposta do script: `"status": "ok"`

Se o script retornar o mesmo erro `Unable to retrieve the FCM server key`:

- Upload nao aplicou na conta/projeto corretos, ou
- JSON e de **outro** projeto Firebase que nao bate com `google-services.json` do APK

### C2. Confirmar no DBeaver

Disparar novo panico de teste e consultar:

```sql
SELECT attempt_type, success, receipt_status, error,
       LEFT(target_token, 40) AS token,
       created_at
FROM "PanicNotificationLog"
WHERE panic_event_id = (
  SELECT id FROM "PanicEvent" ORDER BY created_at DESC LIMIT 1
)
ORDER BY created_at;
```

Esperado para push:

| Campo | Valor |
|-------|-------|
| `attempt_type` | `EXPO_RESPONSE` |
| `success` | `true` |
| `receipt_status` | `PENDING` → depois `ok` |
| `error` | `NULL` |

### C3. Contatos sem token

Apos FCM OK, cada contato com `TOKEN_LOOKUP` / `contact_user_without_device_token` deve:

1. Desinstalar app (opcional mas recomendado).
2. Instalar vc25.
3. Login + **aceitar notificacoes**.
4. Confirmar no DBeaver:

```sql
SELECT owner_id, LEFT(token, 48), updated_at
FROM "DeviceToken"
WHERE owner_type = 'USER'
ORDER BY updated_at DESC;
```

---

## Parte D — Teste E2E alarme (apos C1 OK)

1. Contato: login, token registrado, app morto (swipe away).
2. Titular: disparar **novo** panico.
3. Em ~30s: notificacao + som na barra.
4. Toque na notificacao → modal → reconhecer → alarme para.

Cenarios a retestar: minimizado, tela bloqueada, app morto.

---

## Plano B — Firebase com Gmail pessoal (se Parte A3 bloqueada)

Use **somente** se nao conseguir gerar chave no `vitaguard-franca` municipal.

1. Firebase Console com **Gmail pessoal** (nao Workspace Prefeitura).
2. Criar projeto ex.: `vitaguard-push-franca`.
3. Adicionar app Android: package **`br.gov.sp.franca.vitaguard`** (identico).
4. Baixar novo `google-services.json` → substituir `apps/mobile/google-services.json`.
5. Gerar chave privada da conta de servico (deve funcionar).
6. Upload dessa chave no Expo (Parte B).
7. **Rebuild APK obrigatorio** (JSON embarcado mudou):

```bash
APP_VARIANT=vitaguard ./scripts/verify-fcm-setup.sh
./scripts/build-mobile-apk.sh vitaguard
```

8. Reinstalar APK nos dispositivos contato.

---

## Troubleshooting

| Sintoma | Causa provavel | Acao |
|---------|----------------|------|
| Mesmo erro FCM apos upload | Conta Expo errada ou app id errado | Repetir Parte B na conta `prefeitura-municipal-de-franca` |
| Expo `ok` mas celular silencioso | Token antigo / sem permissao | Relogin; `test-expo-push.sh`; bateria |
| `DeviceNotRegistered` no receipt | Token invalido | Desinstalar, reinstalar, relogin |
| `InvalidCredentials` no receipt | JSON FCM de projeto diferente do APK | Alinhar Firebase JSON + google-services.json + Expo |
| Foreground OK, background nao | Poll vs push | Normal antes do fix; retestar apos C1 |

## Referencias

- [**Guia completo Firebase + Expo + FCM (06-guias-rapidos)**](../../06-guias-rapidos/GUIA_INTEGRACAO_FIREBASE_EXPO_FCM_PUSH.md)
- [Expo — FCM credentials](https://docs.expo.dev/push-notifications/fcm-credentials/)
- [`FCM_FIREBASE_H1_SETUP.md`](FCM_FIREBASE_H1_SETUP.md)
- [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](../../05-gestao-projeto/mobile/DIAGNOSTICO_FCM_EXPO_2026-06-19.md)
