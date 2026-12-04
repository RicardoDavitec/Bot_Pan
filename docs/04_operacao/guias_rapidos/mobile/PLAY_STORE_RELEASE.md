# Release Google Play Store — VitaGuard

**Pacote:** `br.gov.sp.franca.vitaguard`  
**Variante:** `vitaguard`  
**Formato:** Android App Bundle (`.aab`)

---

## 1. Versao atual (referencia)

Conferir em `apps/mobile/app.config.js`:

- `version` — versionName exibido ao usuario (atual: `2.33`)
- `android.versionCode` — inteiro monotonico exigido pelo Play (atual: `73`)

Nota (23/11/2026): o APK `bot_pan_vitaguard_v2.29_vc699_*` foi nomeado/gerado com `versionCode` 699 por engano (confundiu-se com o `buildNumber` do portal). A linha local correta apos `2.27`/`68` e **`2.29` / `69`**. Use o AAB com `vc69` para a Play (teste interno / homologacao).

Historico de builds: `releases/mobile/REGISTRO_VERSOES.md`

**Regra:** cada envio ao Play deve ter `versionCode` maior que o anterior publicado.

---

## 2. Pre-requisitos

| Item | Onde |
|------|------|
| Upload key (keystore) | `apps/mobile/signing/Chave_Vitaguard.keystore` (local, nao commitar) |
| Config de assinatura | `apps/mobile/signing/keystore.properties` (copiar de `keystore.properties.example`) |
| SHA1 upload key **exigida pelo Play** (integridade do app) | `71:F3:7F:38:F9:53:91:22:DA:AF:6C:5F:98:96:8D:49:C5:AB:E4:99` |
| SHA1 da `Chave_Vitaguard.keystore` **nesta estação** (`~/.secrets` / `apps/mobile/signing`) | `FC:97:E6:C1:4C:B7:CC:8A:23:8E:F8:D3:78:E1:F6:68:22:15:99:C9` |

**Bloqueio conhecido (23/11/2026 e 22/09/2026):** o AAB gerado aqui sai com `FC:97:…`. O Console rejeita porque ainda exige `71:F3:…`. A chave `71:F3` **não está** nesta estação. Ou recupera-se o keystore original, ou pede-se **reset da upload key** no Play para registrar o certificado `FC:97` (PEM exportado em `releases/mobile/aab/upload_certificate_FC97_vitaguard-key.pem`).
| Conta Play Console | Acesso ao app VitaGuard (`br.gov.sp.franca.vitaguard`) |

Historico de assinatura: `docs/03-compilacao/problemas-e-solucoes/TENTATIVA_2026-05-11_PLAYSTORE_SHA1_ASSINATURA_INVALIDA.md`

---

## 3. Gerar AAB (WSL)

```bash
cd /home/wsl/projetos/Bot_Pan
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
./scripts/build-mobile-aab.sh vitaguard
```

Saida nomeada em:

```text
releases/mobile/aab/bot_pan_vitaguard_v<version>_vc<code>_<timestamp>.aab
```

O script executa `expo prebuild` + `gradlew bundleRelease`.

---

## 4. Upload no Play Console (manual)

1. Abrir [Google Play Console](https://play.google.com/console)
2. Selecionar app **VitaGuard** (`br.gov.sp.franca.vitaguard`)
3. **Teste** > **Teste interno** (recomendado para primeira subida)
4. **Criar nova versao** (ou novo release)
5. Fazer upload do `.aab` gerado em `releases/mobile/aab/`
6. Preencher notas da versao (o que mudou nesta release)
7. Revisar e **enviar para analise**

Confirmar no console que o `versionCode` exibido e o esperado antes de publicar.

---

## 5. Alternativa: EAS Submit

Requer login Expo (`eas login`) e credenciais Android no EAS.

```bash
cd apps/mobile
npx eas-cli login
npx eas-cli build --platform android --profile production
npx eas-cli submit --platform android --latest
```

Perfil `production` em `eas.json` ja define `APP_VARIANT=vitaguard` e `buildType: app-bundle`.

---

## 6. Validacao pos-publicacao

1. No Play Console: confirmar `versionCode` publicado no track
2. No aparelho: Configuracoes do app > versao instalada
3. Testar fluxos criticos: login, panico, alertas recebidos, co-contatos

---

## 7. Troubleshooting

| Sintoma | Acao |
|---------|------|
| Assinatura SHA1 invalida | Conferir `keystore.properties` e upload key no Play |
| App instalado sem mudancas novas | Verificar se o AAB correto foi enviado (nome com vc certo) |
| versionCode ja usado | Incrementar em `app.config.js` e rebuild |
| AAB assinado com debug | Configurar `keystore.properties` antes do build |
| Aviso R8/desofuscacao no upload | Seguro ignorar enquanto `minifyEnabled=false` no `build.gradle` |
| `android/` apagado apos prebuild | Script copia keystore de `apps/mobile/signing/` automaticamente |
