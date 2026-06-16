# Correcao alarme apos reconhecimento — 16/06/2026

## Sintoma
Alarme reativava a cada ~5–10s apos reconhecimento do alerta e desligamento do panico.

## Causas
1. **Pulsos locais de notificacao** (`alarm_pulse`) tocavam `emergency_alarm` em loop mesmo apos reconhecimento.
2. **Alerta pendente** em AsyncStorage nao era limpo ao reconhecer.
3. **Corrida** entre `markAlertHandled` (async) e poll/push reabrindo o fluxo.
4. **Backend:** `acknowledgeAlert` nao mudava status do evento de `OPEN` para `ACKNOWLEDGED`.

## Correcoes
- `dismissPanicAlertSession()` centraliza parada do alarme, limpeza pendente e marcacao imediata como tratado.
- Pulsos de notificacao sem som (som continua apenas no `expo-av`).
- Handler de notificacao ignora `alarm_pulse` (sem som/banner).
- `cancelAllScheduledNotificationsAsync` ao parar alarme.
- Backend atualiza status do evento no `acknowledgeAlert`.

## Versao
`2.02` / `versionCode` 14

## Validacao
1. Disparar panico como titular.
2. Contato reconhece alerta.
3. Titular desliga interruptor.
4. Confirmar que alarme nao retorna apos 1–2 minutos.
