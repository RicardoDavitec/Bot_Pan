# Sessao 18/06/2026 — encerramento (pausa trabalho externo)

## Sumario executivo

Sessao focada em **FCM H1**, migracao Expo para conta **prefeitura-municipal-de-franca**, testes de campo e correcoes de regressao no alarme. **Foreground OK**; **background minimizado/morto ainda falha** — hipotese principal: **push FCM nao entrega** (token Expo antigo / canal Android), nao logica de alarme JS. Usuario pausa para **teste de movimentacao em deslocamento**; retoma com **deploy backend + APK vc25**.

## Commits do dia (ate pausa)

| Commit | Descricao |
|--------|-----------|
| `0739204` | FCM vitaguard-franca, Expo prefeitura, limpeza token, vc23 |
| `d7c8d1b` | Fix regressao alarme minimizado (startAlarm false), vc24 |

**Pendente commit:** vc25 — canal v3, push token bootstrap, backend token mais recente, script teste push.

## Infra concluida nesta sessao

| Item | Status |
|------|--------|
| Firebase `vitaguard-franca` + `google-services.json` | OK |
| Politica org davitec (FCM V1 key) | OK |
| Expo `prefeitura-municipal-de-franca/vitaguard-franca` | OK — projectId `044995e1-3423-4bff-8468-a3df58398dc1` |
| FCM V1 + keystore upload Expo Credentials | OK |
| APK vc23–vc25 gerados localmente | OK (nao commitados) |

## Testes de campo

| Cenario | Resultado |
|---------|-----------|
| App aberto (foreground) | Alarme toca e para apos reconhecimento — OK |
| App minimizado (pos vc24) | **Falhou** — regressao corrigida em vc24, reteste pendente |
| App minimizado/morto (pos vc24/vc25) | **Falhou** — push provavelmente nao chega |
| Movimentacao usuario em deslocamento | **Em teste pelo usuario** (pausa externa) |

## Diagnostico consolidado

1. **Foreground nao usa push** — poll 60s abre modal; explica alarme OK sem FCM.
2. **Minimizado/morto exigem push** — sem entrega FCM = silencio total.
3. **Regressao vc24** — `{ startAlarm: false }` bloqueava alarme minimizado; corrigido em `d7c8d1b`.
4. **Pos vc24 ainda falhou** — foco em token Expo (migracao projeto) e canal Android imutavel.

## Alteracoes apos ultimo commit (`d7c8d1b`)

### Backend
- `panic-events.service.ts`: envia push so ao **token Expo mais recente** por contato; canal **`emergency-alerts-v3`**; logs `warn` em falha Expo.

### Mobile (vc25)
- Canal **`emergency-alerts-v3`** (plugin, MainApplication, Manifest, panic-notification, app.config).
- `_layout`: registro push token no bootstrap (usuario logado).
- `push-notifications.ts`: logs de sucesso/falha no registro.
- `app.config.js`: versionCode **25**.

### Scripts
- `scripts/test-expo-push.sh` — teste push direto Expo (validar token/FCM sem disparar panico).

## Proximas acoes (ao retomar)

1. Usuario: concluir teste **movimentacao** em deslocamento.
2. **Deploy backend** no servidor (`git pull` + restart).
3. Desinstalar app → instalar **vc25** (`bot_pan_vitaguard_v2.09_vc25_18-06-26_13-52.apk`).
4. Login contato → confirmar log `[Push] Token registrado...`.
5. `./scripts/test-expo-push.sh 'ExponentPushToken[...]'` com app morto.
6. Consultar `PanicNotificationLog` no evento de teste.
7. Retestar minimizado → morto (swipe away).

## Item 2.1 checklist

**Parcial** — infra FCM/Expo OK; entrega push em campo **nao validada**. Retomar apos vc25 + deploy backend.

## APK local (nao commitado)

- `releases/mobile/apk/bot_pan_vitaguard_v2.09_vc25_18-06-26_13-52.apk` — candidato ao reteste.
