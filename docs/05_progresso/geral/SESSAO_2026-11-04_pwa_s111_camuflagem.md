# Sessão — F2.S111 modo camuflado PWA + RN-043/044

- **Data:** 04/11/2026
- **Plano:** Linha 9 `pwa_paliativo_pre_ios-28_10_26-11_21.md`

## Entrega

1. **RN-043** — titular nunca recebe alarme do próprio acionamento.
2. **RN-044** — contatos, cuidadores, operadores e canais (SMS, Web Push, Expo, voz, escalonamento) avisam quando o titular acionou em `CAMOUFLAGE`.
3. **PWA** — toggle em Configurações; UI “Calorias Fácil”; `triggerMode=CAMOUFLAGE` no disparo; badge em recebidos.
4. **Painel** — badge “Modo camuflado” na lista ao vivo.
5. **APK** — título/nota em alertas recebidos quando `triggerMode=CAMOUFLAGE` (requer rebuild).

## Fora deste repo

- **samu-operacional:** espelhar RN-044 nas telas que consomem o evento (pedido separado).

## Deploy

- `git push` origin; no servidor: `git pull` + `docker compose up -d --build`.
- APK: build local + `adb install` no PowerShell.
