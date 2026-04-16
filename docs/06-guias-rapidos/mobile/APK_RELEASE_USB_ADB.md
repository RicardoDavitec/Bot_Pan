# APK release + USB + ADB (sem Expo Go, sem Metro)

**Escopo:** `Bot_Pan_Cursor/apps/mobile` (Expo 54 / RN 0.81).  
**Objetivo:** artefato `app-release.apk` + instalação via `adb install`. O JS fica **embutido** no APK — não usar Metro nem Expo Go após instalar.

**Desenvolvimento no aparelho com USB (sem Expo Go, com Metro):** não é este guia rápido. Siga a seção [Desenvolvimento no aparelho sem Expo Go via USB e Metro](../../03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md#desenvolvimento-no-aparelho-sem-expo-go-via-usb-e-metro) no guia longo. Em resumo: suba o Metro (`npx expo start` na pasta `apps/mobile`, ou `npm run dev:mobile` / `npm run dev:mobile:lan` na raiz); no WSL com `ADB_SERVER_SOCKET` apontando ao ADB no Windows, rode `adb reverse tcp:8081 tcp:8081` (ajuste a porta se o Metro não for 8081); com o Metro rodando, `npx expo run:android` em `apps/mobile` ou `npm run dev:mobile:android:usb` na raiz.

**Referência detalhada (leigos / apoio):** [GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md](../../03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md).

**LOG retroativo de dificuldades:** [LOG_TENTATIVAS_2026-04-15_MOBILE_EXPO_APK_USB.md](../../03-compilacao/problemas-e-solucoes/mobile/LOG_TENTATIVAS_2026-04-15_MOBILE_EXPO_APK_USB.md).

---

## 1. Pré-requisitos

| Item | Onde |
|------|------|
| Node 20+, JDK 17+, Android SDK (`ANDROID_HOME`) | WSL (build) |
| Platform-Tools (`adb`) no PATH | **Windows** (USB) |
| Arquivo `apps/mobile/.env` | Repo (URLs `EXPO_PUBLIC_*` / `APP_VARIANT`) |

---

## 2. Celular: depuração USB

1. Ajustes → Sobre o telefone → tocar **7x** em “Número da versão”.
2. Ajustes → **Opções do desenvolvedor** → **Depuração USB** = ligado.
3. USB: notificação → modo **MTP** (transferência de arquivos), não só carregar.
4. Na primeira conexão: aceitar **RSA** (“Permitir depuração USB”).

---

## 3. Windows: validar ADB

```powershell
adb kill-server
adb start-server
adb devices -l
```

Esperado: `... device`. Se `unauthorized`, aceitar no celular ou **revogar autorizações USB** e reconectar.

---

## 4. WSL: por que `adb devices` vazio?

O daemon `adb` iniciado **dentro do WSL** escuta em `127.0.0.1:5037` **no Linux** — não enxerga o USB anexado ao **Windows**.

**Opção A — Instalar APK pelo Windows (recomendado)**

```powershell
adb install -r "\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan_Cursor\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```

(Ajuste distro/caminho.)

**Opção B — `adb` no WSL apontando para o servidor no Windows**

```bash
export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf | awk '{print $2}'):5037
adb devices -l
adb install -r apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

---

## 5. WSL: gerar o APK

```bash
cd ~/projetos/Bot_Pan_Cursor
chmod +x scripts/build-mobile-apk.sh
./scripts/build-mobile-apk.sh mainline
```

- O script **fonte** `apps/mobile/.env` (se existir) e exporta `API_BASE_URL` / `APP_CHANNEL` a partir de `EXPO_PUBLIC_*` quando faltarem.
- Fluxo interno: `npx expo prebuild --platform android --clean` → `cd android && ./gradlew assembleRelease`.

**Saída típica:** `apps/mobile/android/app/build/outputs/apk/release/app-release.apk`

**Raiz do monorepo (npm):** `npm run build:mobile:apk:mainline`

---

## 6. API embutida no bundle

- `app.config.ts` → `extra.apiBaseUrl` / `appChannel` (lidos em runtime via `expo-constants`).
- Produção HTTPS com Nginx do repo: base **`https://panico.franca.sp.gov.br/api`**, health em **`/health`** (fora de `/api`). Ver `docker/proxy/nginx.conf`.

Alterou `.env` → **rebuild** do APK.

---

## 7. Problemas frequentes (técnico)

| Sintoma | Ação |
|---------|------|
| WSL `no devices`, Windows `device` | Instalar pelo Windows ou `ADB_SERVER_SOCKET` (§4). |
| `npm` erro em `\\wsl$\...` | Rodar `npm`/`gradle` só no WSL com `/home/...`. |
| PowerShell bloqueia `npm.ps1` | `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` ou `npm.cmd`. |
| Gradle SDK | Instalar **API 36** + **Build-Tools 36.x**. |
| Expo Go “fail to download remote update” | Fluxo errado para este objetivo — usar APK instalado, não Expo Go. |
| DNS `api.panico...` NXDOMAIN | Registro inexistente na zona; ajustar URL no `.env` ou pedir DNS à infra. |

---

## 8. Comandos úteis extras

```bash
# Logcat filtrado (Windows ou WSL com ADB_SERVER_SOCKET)
adb logcat | findstr /i "ReactNative Expo"
```

```powershell
# Desinstalar pacote (ajuste applicationId se flavor paralelo)
adb uninstall com.vitaguard.mobile
```
