# Estrategia consolidada — alarme background (item 2.1) — 17/06/2026

## Resultado objetivo

Parar o ciclo de correcoes JS/pulsos/parser e seguir **um unico caminho novo**: validar e corrigir **entrega FCM nativa (H1)** para app **morto** (swipe away). Foreground ja esta parcialmente validado (v2.03+); background com app morto **nunca foi concluido** no projeto.

---

## Por que parecia funcionar antes sem Firebase no repo

### Evidencia no Git (commits anteriores a `7301f1f`)

```bash
git log --all --full-history -- "**/google-services.json"
# Unico resultado: 620d9a3 (17/06) — google-services.json.example
```

- **`google-services.json` nunca existiu** no repositorio — nao houve delete indevido.
- Commits `45bb3fa` (09/06), `7301f1f` (16/06) implementaram alarme background com `expo-av`, canal, task JS e pulsos — **sem** plugin Gradle Firebase.

### Dois cenarios distintos (fonte da confusao)

| Cenario | Processo Android | O que toca o alarme | Validado no projeto? |
|---------|------------------|---------------------|----------------------|
| **App minimizado** (Home, ainda na memoria) | JS pode rodar brevemente | Task + pulsos + `expo-av` (`7301f1f`) | **Provavel** — relato pos-7301f1f |
| **App morto** (swipe away) | So FCM nativo | Notificacao na barra + som do canal | **Nunca** — docs 10/06 e 16/06 |

Referencias:
- `SESSAO_2026-06-10`: teste pedia som com app **minimizado**, nao morto.
- `SESSAO_2026-06-16`: item 2.1 **parcial** — *background com app morto pendente*.

### O que existia antes (sem `google-services.json` no repo)

1. `expo-notifications` ja inclui `firebase-messaging` no APK (transitivo).
2. Backend envia para Expo Push API (`exp.host`) desde maio/2026.
3. PostgreSQL guarda `DeviceToken` (token Expo no login).
4. Pulsos locais sustentavam alarme com app **suspenso**, nao morto.

---

## Por que Firebase se o banco e PostgreSQL/Prisma

Sao **camadas diferentes** — nao concorrentes.

```mermaid
sequenceDiagram
  participant PG as PostgreSQL/Prisma
  participant API as Backend NestJS
  participant Expo as Expo Push API
  participant FCM as Firebase FCM
  participant Cel as Android

  Note over PG: Usuarios, eventos, tokens, logs
  API->>PG: Le DeviceToken do contato
  API->>Expo: POST push (sound, channelId, dados)
  Note over Expo: Credencial FCM V1 (Firebase Console)
  Expo->>FCM: Entrega na rede Google
  FCM->>Cel: Notificacao + som (app morto)
```

| Camada | Tecnologia | Funcao |
|--------|------------|--------|
| Dados da aplicacao | PostgreSQL + Prisma | Persistencia de negocio |
| Envio de push | Backend → Expo Push API | Monta payload e chama `exp.host` |
| Entrega no Android | Firebase FCM | Ultima milha (exigido pelo Google) |
| Identidade do app no dispositivo | `google-services.json` | Registra o APK no projeto Firebase |

Firebase **nao substitui** o banco. E o canal de notificacao push do Android (mesma familia que WhatsApp, Telegram, etc.). Custo documentado como gratuito em `ANALISE_CUSTO_OPERACIONAL_2026-05-20.md`.

---

## O que NAO repetir

| Estrategia | Versoes | Por que parar |
|------------|---------|---------------|
| Variar `panic-alarm-loop` / pulsos / parser | v2.02–v2.08 | JS nao roda com app morto |
| Restaurar codigo `7301f1f` sozinho | v2.04, v2.07 | Ajuda minimizado; nao resolve morto |
| Push **data-only** Android | v2.06 | Zero notificacao com app morto |

---

## Plano H1 (unico caminho ainda nao executado de ponta a ponta)

### Infra ja no repo (commit `620d9a3`, v2.09 vc21)

- `apps/mobile/plugins/with-google-services.js`
- `apps/mobile/google-services.json.example`
- `apps/mobile/app.config.js` — `android.googleServicesFile`
- `scripts/verify-fcm-setup.sh` — bloqueia build sem JSON real
- `docs/03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md`

### Estado em 17/06/2026 (tarde)

| Etapa | Status |
|-------|--------|
| Projeto Firebase `vitaguard-franca` | Concluido |
| `google-services.json` (`br.gov.sp.franca.vitaguard`) | Concluido (local, untracked) |
| Remetente FCM `838125757351` | Concluido |
| FCM V1 conta de servico | **Bloqueado** — org municipal; **sem TI** — usar Gmail pessoal fora da org |
| Upload FCM V1 no Expo | **Pendente — erro confirmado 19/06** |
| Build APK vc25 | Concluido |
| Teste E2E app morto | Falhou — causa: FCM V1 ausente no Expo |

### Diagnostico DBeaver (19/06/2026)

`EXPO_RESPONSE` com erro `Unable to retrieve the FCM server key...` — ver [`DIAGNOSTICO_FCM_EXPO_2026-06-19.md`](DIAGNOSTICO_FCM_EXPO_2026-06-19.md).

**Proximo passo unico:** [`GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md`](../../03-compilacao/mobile/GUIA_CORRIGIR_FCM_EXPO_PASSO_A_PASSO.md)

### Pendente (ao retomar — 19/06)

1. **Upload FCM V1 no Expo** (Parte A + B do guia passo a passo).
2. `./scripts/test-expo-push.sh` com app morto.
3. Novo panico → `PanicNotificationLog` com `EXPO_RESPONSE` ok.
4. Contatos sem token: relogin vc25.
5. SMS Twilio 400 — investigar em paralelo.

**APK local:** `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc25_18-06-26_13-52.apk`

Ver `SESSAO_2026-06-18_ENCERRAMENTO.md`.

### Teste E2E obrigatorio (app morto, nao minimizado)

1. Contato: login, notificacoes OK, abrir app 1x, **swipe away**
2. Titular: disparar **novo** panico
3. Em 30s: notificacao na barra? som? vibracao?
4. Toque na notificacao → modal → reconhecer → alarme para?
5. Consultar `PanicNotificationLog` no backend (isola envio vs dispositivo)

### Se H1 OK mas som fraco

- H2: canal `emergency-alerts-v2` nativo (plugin `with-emergency-notification-channel.js`)
- H4: otimizacao de bateria / autostart do fabricante
- Futuro: Foreground Service (som continuo) — so apos FCM basico funcionar

---

## Estado das versoes (referencia)

| Versao | Foco | Background app morto |
|--------|------|------------------------|
| v2.01 vc13 (`7301f1f`) | Task + pulsos + deep link | Nao validado (morto) |
| v2.03 vc15 | Fix foreground pos-reconhecimento | Quebrou minimizado |
| v2.07–v2.08 | Restaurar 7301f1f + separar foreground | Falhou em campo |
| v2.09 vc21 | Infra H1 Firebase | **Build bloqueado** — falta JSON real |

---

## Arquivos de continuidade

- Rastreio detalhado: `RASTREIO_ALARM_BACKGROUND_2026-06-16.md`
- Guia operacional H1: `docs/03-compilacao/mobile/FCM_FIREBASE_H1_SETUP.md`
- Checklist geral: `docs/05-gestao-projeto/geral/Refinamentos gerais Jun26.md` (item 2.1)
- Fix foreground: `FIX_ALARME_POS_RECONHECIMENTO_2026-06-16.md`

## Proximo item do plano apos 2.1 OK

Item **10.1** — campos obrigatorios e-mail/telefone no convite de contato.
