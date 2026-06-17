# Execucao em background (item 2.1) — 16/06/2026

## Objetivo
Permitir que contatos recebam e reajam a alertas de panico/saude mesmo com o app fechado ou em segundo plano.

## O que foi implementado

### Push FCM (via Expo)
- Task de background (`expo-task-manager` + `expo-notifications`) dispara alarme e persiste alerta pendente ao receber push com app morto/suspenso.
- Backend envia `_contentAvailable: true` para acordar o app no iOS em background.
- Canal Android `emergency-alerts-v2` com prioridade maxima, som customizado e `USE_FULL_SCREEN_INTENT`.
- `enableBackgroundRemoteNotifications: true` no plugin `expo-notifications`.

### Deep link (SMS e notificacao)
- Schemes `vitaguard://` e `botaodopanico://` com rota `received/{eventId}`.
- Ao abrir o app pelo link do SMS ou pela notificacao, o modal de reconhecimento e exibido automaticamente.

### Retomada em foreground
- Renova token push ao voltar ao app (`AppState` active).
- Poll de eventos OPEN recentes ao foreground e a cada 10s com app aberto (fallback quando push falha).

### Persistencia de alerta pendente
- `pending-panic-alert.ts` guarda o ultimo alerta recebido em background para exibir o modal na proxima abertura do app.

## Limitacoes conhecidas (Android/iOS)

| Recurso | Status |
|---------|--------|
| Push FCM / Expo | Implementado |
| Alarme em background via task | Implementado (Android; iOS depende de permissao e estado do app) |
| Interceptar SMS no dispositivo | **Nao implementado** — restrito no Android 10+ (exige app padrao de SMS); fallback via SMS enviado pelo backend |
| BroadcastReceiver SMS | **Nao implementado** — mesma restricao; SMS do backend ja cobre contatos offline |
| Foreground service permanente | **Nao implementado** — evitado nesta fase por consumo de bateria (ver item 2.2) |

## Arquivos principais
- `apps/mobile/lib/background-notification-task.ts`
- `apps/mobile/lib/pending-panic-alert.ts`
- `apps/mobile/lib/deep-link-panic.ts`
- `apps/mobile/app/_layout.tsx`
- `apps/mobile/app.config.js`
- `apps/backend/src/panic-events/panic-events.service.ts`

## Proximo passo do plano
Item **10.1** — campos obrigatorios de e-mail/telefone no convite de contato.

## Item 2.2 (mesmo build)
Ver `BATERIA_2.2_2026-06-16.md` — poll 60s, pulso limitado, `version` 2.01 / `versionCode` 13.

## Validacao (atualizado 17/06/2026)
- Foreground v2.03+: alarme toca e para apos reconhecimento — OK em teste de campo.
- Background app morto: **FALHOU** — ver `RASTREIO_ALARM_BACKGROUND_2026-06-16.md`.
- Estrategia definitiva H1: **`ESTRATEGIA_ALARM_BACKGROUND_H1_2026-06-17.md`**.

## Validacao recomendada (apos correcao FCM)
1. Build release Android (`vc` incrementado) e instalar em dispositivo fisico.
2. Login como contato; fechar app completamente.
3. Disparar panico como usuario; verificar push, som e modal ao abrir.
4. Testar link SMS `botaodopanico://received/{id}` e `vitaguard://received/{id}`.
