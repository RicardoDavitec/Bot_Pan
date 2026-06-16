# Otimizacao de bateria (item 2.2) — 16/06/2026

## Objetivo
Reduzir consumo de bateria do app sem comprometer recebimento de alertas de emergencia.

## Mudancas

### Poll de eventos OPEN (fallback)
- Intervalo aumentado de **10s** para **60s** (`OPEN_ALERT_POLL_INTERVAL_MS`).
- Poll **somente** para usuarios que recebem alertas (`supportOnly` ou flag `@panico_alert_recipient`).
- Poll **pausado** enquanto o modal de reconhecimento estiver aberto.
- Poll imediato ao voltar ao foreground (AppState `active`) mantido para contatos.

### Pulso de notificacao Android
- Intervalo do pulso de **3s** para **5s**.
- Pulso de notificacao limitado a **3 minutos**; som e vibracao continuam ate reconhecimento.

### iOS background modes
- Removido `fetch` de `UIBackgroundModes` (nao havia `expo-background-fetch` em uso).

## Trade-off
Menos poll = maior dependencia do push FCM (caminho principal do 2.1). SMS do backend continua como fallback offline.

## Arquivos
- `apps/mobile/lib/alert-poll-policy.ts`
- `apps/mobile/lib/open-received-alert-flow.ts`
- `apps/mobile/lib/panic-alarm-loop.ts`
- `apps/mobile/app/_layout.tsx`
- `apps/mobile/app/login.tsx`
- `apps/mobile/app.config.js` (`version` 2.01, `versionCode` 13)

## Proximo passo do plano
Item **10.1** — campos obrigatorios de e-mail/telefone no convite de contato.
