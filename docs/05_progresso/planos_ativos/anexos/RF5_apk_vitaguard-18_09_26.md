# Anexo RF5 — APK VitaGuard

> Fase **RF5** · RN-BP-04, 07–09, 17

## Precisa de APK novo? Sim (esta linha)

| Item | APK |
|------|-----|
| Flags SAMU I6–I8 (GPS web, cadastro no SOS backend) | Não — APK 17/09 15:05 ok |
| Perfil só pânico | Sim — desligar switch `healthModeEnabled` / não enviar `HEALTH` |
| Perfil só saúde | Sim — sem botão Safe Vida |
| Perfil ambos | Sim — dois acionamentos explícitos |
| Matrícula SIGS | Não na UI do celular (gate no backend); mensagem de erro se SOS saúde recusado |

`apps/mobile/app/(tabs)/index.tsx` hoje: `eventType: healthModeEnabled ? 'HEALTH' : 'PANIC'` (estado local).

## Entrega

Build `vitaguard` + `adb install -r` (PowerShell). versionCode +1 se for distinguir da USB anterior.
