# Alarme Teste — APK isolado

APK minimo para validar som, vibracao e tela de alarme **sem login, API ou push**.

## Build

```bash
cd /home/wsl/projetos/Bot_Pan
npm run build:alarm-test:apk
```

## Instalar (PowerShell Windows)

```powershell
adb install -r "\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\apps\alarm-test\android\app\build\outputs\apk\release\app-release.apk"
```

Pacote: `br.gov.sp.franca.alarmtest` (coexiste com VitaGuard).

## Uso

1. Abrir app **Alarme Teste**
2. Tocar **DISPARAR ALARME**
3. Deve abrir tela vermelha fullscreen + vibracao + som em loop + pulso de notificacao a cada 3s
4. Tocar **PARAR ALARME** para encerrar
5. Ler o log na tela — mostra erros de som/vibracao/pulso

## Interpretacao

| Resultado | Significado |
|-----------|-------------|
| Som + vibracao OK | Hardware e expo-av funcionam; bug esta no fluxo do VitaGuard |
| So pulso/notificacao OK | expo-av falha no aparelho; usar estrategia via notificacoes |
| Nada funciona | Permissoes, volume, DND ou canal Android do aparelho |
