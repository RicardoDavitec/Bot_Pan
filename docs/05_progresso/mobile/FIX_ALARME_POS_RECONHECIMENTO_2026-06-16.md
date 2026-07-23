# Correcao alarme apos reconhecimento — 16/06/2026

## Sintoma (regressao v2.02)
- Alarme em background parou de funcionar.
- Com app aberto, alarme continuava apos reconhecimento.

## Causa raiz
1. **Notificacoes locais repetidas** (`alarm_pulse` a cada 5s) no canal `emergency-alerts-v2` com som padrao `emergency_alarm` — o Android tocava o canal mesmo apos `stopPanicAlarmLoop`.
2. **Multiplos pontos** chamavam `startPanicAlarmLoop` (_layout, poll, modal, background) — reiniciavam o som apos parada.
3. Reconhecimento dividido entre modal e layout gerava corrida.

## Correcao v2.03
- **Som unico:** apenas `expo-av` em loop (sem notificacoes locais repetidas).
- **Som so no modal** `AcknowledgeAlertModal` — poll/push so abrem o modal.
- **`acknowledgePanicAlert()`** unificado: marca tratado → para audio → API → persiste.
- **Background:** task salva pendente + tenta `startEmergencyAlarm`; push FCM continua com som do servidor.
- **Cleanup** do modal chama `stopPanicAlarmLoop` ao desmontar.

## Correcao v2.04 (regressao background)
- **Causa:** v2.03 removeu pulsos locais que sustentavam alarme em background (7301f1f).
- **Fix:** `backgroundReinforcement: true` so na task headless; foreground sem pulsos.
- **Parada:** `acknowledgePanicAlert()` → `stopPanicAlarmLoop()` + `cancelAllScheduledNotificationsAsync()`.

## Versao
`2.04` / `versionCode` 16

## Validacao
1. Foreground: OK (v2.03).
2. Background app morto: **retestar v2.04** — ver `RASTREIO_ALARM_BACKGROUND_2026-06-16.md`.

## Historico v2.02 (regressao corrigida em v2.03)
1. Titular dispara panico; contato com app **fechado** — push deve tocar (FCM).
2. Contato abre app, reconhece — alarme **para imediatamente**.
3. Titular desliga interruptor — sem alarme nos 2 min seguintes.
4. Novo disparo (novo evento) — alarme volta a funcionar.
