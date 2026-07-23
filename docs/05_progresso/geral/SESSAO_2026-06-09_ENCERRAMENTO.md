# Sessao 2026-06-09 — Encerramento

**Data:** 2026-06-09  
**Foco:** alarme persistente no app contato (VitaGuard), painel web ao vivo, SMS, deploy  
**Status ao encerrar:** alarme no VitaGuard ainda nao validado; app isolado `alarm-test` funcionou no aparelho

---

## Sumario executivo

1. Stack Docker confirmada operacional em `172.21.31.167` (`~/deploys/Bot_Pan`).
2. Pull remoto, commits web (SSE nginx + carga inicial eventos), mobile (som `emergency_alarm`, prebuild vitaguard).
3. Alarme persistente no VitaGuard: multiplas tentativas sem sucesso em dispositivo real.
4. Criado APK isolado `apps/alarm-test` — **som + vibracao + pulso funcionaram** no mesmo aparelho.
5. Diagnostico: hardware e expo-av OK; bug esta na integracao VitaGuard (notificacao/modal/lifecycle).
6. Correcao local identificada (`showAlert` sem `useCallback` parava alarme no cleanup do useEffect) — **ainda nao validada pelo usuario apos rebuild vc6**.

---

## Commits locais (nao enviados ao remoto ao encerrar)

| Hash | Descricao |
|------|-----------|
| `7cddbb9` | fix(web): carga inicial eventos ao vivo e proxy SSE no nginx |
| `e8274d6` | fix(mobile): renomear som emergency_alarm para prebuild android |
| `aa676ce` | build(mobile): sincronizar prebuild android vitaguard |
| `4f5a0cb` | fix(mobile): alarme continuo com canal ALARM e pulso local |
| *(pendente push)* | fix(mobile): cleanup showAlert, modal inicia alarme, app alarm-test |

---

## O que funcionou

| Item | Status |
|------|--------|
| Backend health + Docker no servidor | OK |
| APK VitaGuard instala e recebe push | OK |
| Modal de alerta abre no contato | OK |
| App `Alarme Teste` (isolado) — som/vibracao/pulso | OK |
| Erro de audio no pânico (titular) | Resolvido (sessao anterior) |

---

## O que ainda nao funciona

| Item | Sintoma |
|------|---------|
| Alarme no VitaGuard (contato) | Modal abre, sem "Alarme tocando", sem som insistente |
| SMS Twilio | `SMS_ENABLED`/credenciais nao homologadas no servidor |
| Painel web ao vivo | Parcial — SSE/carga inicial commitados, validacao operacional pendente |

---

## Evidencia do app alarm-test

- Pacote: `br.gov.sp.franca.alarmtest`
- APK: `releases/mobile/apk/alarm-test_2026-06-09_15-10.apk`
- Build: `npm run build:alarm-test:apk`
- Conclusao: expo-av + canal ALARM + vibracao funcionam no aparelho de teste

---

## Hipoteses para amanha

1. **Conflito de audio** — VitaGuard grava/use microfone ou outra tela segura audio mode antes do modal.
2. **Timing** — push + modal + Stack navigator atrasam ou cancelam `startEmergencyAlarm`.
3. **Canal Android legado** — push ainda usa canal antigo sem som; modal deveria usar expo-av direto (como alarm-test).
4. **Abordagem alternativa** — replicar alarm-test dentro do VitaGuard: botao/logica minima no modal, sem depender de `panic-alarm-loop` indireto.

---

## Proximos passos (amanha)

1. Validar APK VitaGuard `versionCode 6` com fix de `useCallback` + alarme no modal.
2. Se falhar: integrar codigo do `apps/alarm-test/App.tsx` diretamente no `AcknowledgeAlertModal` (copiar `startSound` que funcionou).
3. Adicionar log visivel no modal VitaGuard (como alarm-test) para capturar erro de som em campo.
4. Homologar SMS no servidor (`SMS_ENABLED=true` + Twilio).
5. `git push` dos commits locais apos validacao.

---

## Comandos uteis

```bash
# Build VitaGuard
./scripts/build-mobile-apk.sh vitaguard

# Build alarm-test
npm run build:alarm-test:apk

# Instalar (PowerShell)
adb install -r "\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```
