# APK release + USB + ADB

**Escopo:** build local em `Bot_Pan/apps/mobile`.  
**Objetivo:** gerar `app-release.apk`, instalar no Android e manter coexistencia com o app principal ja instalado.

---

## 1. Variante usada no aparelho

- Nome visivel: `Botao do Panico QA`
- Pacote Android: `com.botaodopanico.app.qa`

---

## 2. Build rapido

```bash
cd /home/wsl/projetos/Bot_Pan
JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64 ./scripts/build-mobile-apk.sh paralelo
```

APK esperado:

```text
/home/wsl/projetos/Bot_Pan/apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

---

## 3. Instalacao via ADB (PowerShell Windows)

O build roda no WSL; a instalacao no aparelho deve ser feita no **PowerShell do Windows** (nao funciona de forma confiavel a partir do WSL).

```powershell
adb devices
adb install -r "\\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```

Caminho Windows alternativo (se o acima falhar):

```powershell
adb install -r "\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```

Verificar pacote instalado:

```bash
adb shell pm list packages | grep botaodopanico
```

---

## 4. Script completo

```bash
cd /home/wsl/projetos/Bot_Pan
./scripts/build_and_install_mobile.sh --variant paralelo
```

---

## 5. Troubleshooting rapido

| Sintoma | Acao |
| -------- | ------ |
| `adb devices` vazio no WSL | Usar `ADB_SERVER_SOCKET` apontando para o daemon do Windows |
| Gradle falha com Java | Forcar `JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64` |
| APK substitui app principal | Confirmar pacote `com.botaodopanico.app.qa` |
| `gradlew` ausente | Rodar o prebuild pelo `./scripts/build-mobile-apk.sh` |
