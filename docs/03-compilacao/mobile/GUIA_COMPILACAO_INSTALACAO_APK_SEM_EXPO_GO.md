# Guia completo: compilar e instalar o APK no celular (sem Expo Go, sem Metro)

**Projeto:** Bot_Pan_Cursor — app mobile em `apps/mobile` (Expo SDK 54, React Native).  
**Objetivo principal deste guia:** gerar um **APK de release** no computador e **instalar no Android via USB** (sem Expo Go, **sem** Metro após instalar).  
**Também documentado abaixo:** fluxo de **desenvolvimento** no mesmo telefone via **USB + ADB**, **com** Metro e **sem** Expo Go (`expo run:android`).

**Última revisão:** abril/2026.

---

## Escolha o fluxo (duas formas com USB)

| Fluxo | Quando usar | Metro ligado? | Comando típico |
|-------|-------------|---------------|----------------|
| **A — Desenvolvimento no aparelho** | Alterar código React Native várias vezes ao dia; depurar com USB. | **Sim** (bundler). | `npx expo start` + `npx expo run:android` (ver [Desenvolvimento no aparelho sem Expo Go](#desenvolvimento-no-aparelho-sem-expo-go-via-usb-e-metro)). Na raiz do monorepo: `npm run dev:mobile:android:usb` com o Metro rodando. |
| **B — APK de release (este guia, Partes 6–8)** | Distribuir build “fechado”; testar sem PC ao lado; JS já dentro do APK. | **Não** após instalar. | `./scripts/build-mobile-apk.sh mainline` + `adb install -r …app-release.apk`. |

**Resumo:** se o **Expo Go não serve** para o vosso caso, o dia a dia de desenvolvimento costuma ser o **Fluxo A**; o **Fluxo B** continua o descrito nas Partes 6 a 8.

---

## Parte 0 — O que você vai fazer (em linguagem simples)

1. No **celular Android**, ligar uma opção chamada **“Depuração USB”** (fica em “Opções do desenvolvedor”).
2. Conectar o celular ao **Windows** com cabo USB.
3. No **computador**, usar um programa de linha de comando chamado **ADB** para **ver** o celular e **instalar** o APK.
4. Opcionalmente, usar o **WSL** (Linux dentro do Windows) para **compilar** o APK — mas o ADB que “enxerga” o cabo USB costuma ser o do **Windows**.

Se algum termo for novo, não tem problema: as seções abaixo explicam **onde clicar** e **o que colar no terminal**.

---

## Parte 1 — Três “lugares” onde você trabalha (importante)

| Lugar | O que é | Para que serve neste guia |
|-------|---------|----------------------------|
| **Windows** | O sistema normal do PC (PowerShell, pastas `C:\`). | **ADB vendo o USB** do celular; às vezes **instalar o APK** com caminho `\\wsl$\...`. |
| **WSL** | Linux integrado (terminal Ubuntu, pasta `/home/...`). | **Rodar** `npm`, `expo prebuild`, `gradlew` para **gerar** o APK no disco Linux. |
| **Celular Android** | O aparelho físico. | Ativar **depuração USB** e **aceitar** a permissão de confiança no PC. |

**Regra de ouro:** o **cabo USB** está ligado ao **Windows**. O ADB rodando **só dentro do WSL**, sem configuração extra, **muitas vezes não vê o celular**. Por isso o guia ensina primeiro o caminho que **funciona sempre**: ADB no **Windows**.

---

## Parte 2 — Preparar o celular (depuração USB), passo a passo

### 2.1 Abrir “Opções do desenvolvedor”

1. Abra **Ajustes** (Configurações) no Android.
2. Vá em **Sobre o telefone** (ou “Sobre o dispositivo”).
3. Localize **Número da versão** (ou “Versão do MIUI”, “Compilação”, depende da marca).
4. **Toque 7 vezes seguidas** nesse item, até aparecer a mensagem de que você virou desenvolvedor.

### 2.2 Ligar a depuração USB

1. Volte à tela principal de **Ajustes**.
2. Entre em **Sistema** → **Opções do desenvolvedor** (em alguns aparelhos o caminho é **Ajustes → Opções do desenvolvedor** direto).
3. Ative o interruptor **Opções do desenvolvedor** (se existir).
4. Ative **Depuração USB**.

Em alguns fabricantes (Xiaomi, OPPO, Realme etc.) pode existir **“Depuração USB (configurações de segurança)”** ou **“Instalar via USB”** — se o guia do fabricante pedir, **ative também**.

### 2.3 Modo de transferência ao conectar o cabo

1. Conecte o cabo USB ao **PC** e ao **celular**.
2. Puxe a **barra de notificações** no celular.
3. Toque na notificação de **USB** / **Carregando via USB**.
4. Escolha **Transferência de arquivos (MTP)** ou **PTP** — **não** deixe só “Somente carregar”, se o aparelho oferecer outra opção.

Use um cabo que **transmita dados** (alguns cabos só carregam).

### 2.4 Autorizar o computador (RSA)

1. Na primeira vez (ou após revogar), deve aparecer um **pop-up** no celular: **“Permitir depuração USB?”** com uma **impressão digital RSA**.
2. Marque **“Sempre permitir neste computador”** se você confia no PC.
3. Toque em **Permitir**.

**Se o pop-up não aparecer:** veja a seção [Problemas e soluções](#parte-9--problemas-e-soluções) (drivers, cabo, revogar autorizações).

---

## Parte 3 — Instalar o ADB no Windows (Android Platform Tools)

1. Baixe o pacote **SDK Platform-Tools** no site oficial da Google para desenvolvedores Android (`https://developer.android.com/tools/releases/platform-tools`).
2. Extraia para uma pasta simples, por exemplo `C:\Android\platform-tools`.
3. Adicione essa pasta ao **PATH** do Windows (Pesquisar “variáveis de ambiente” → **Variáveis de ambiente** → editar **Path** → novo → colar o caminho).
4. Abra um **novo** PowerShell e teste:

```powershell
adb version
```

Se aparecer a versão do `adb`, está certo.

---

## Parte 4 — Testar se o Windows enxerga o celular

1. Com o celular **desbloqueado** na tela inicial, cabo conectado.
2. Abra **PowerShell** como usuário normal (não precisa ser administrador para listar).
3. Rode:

```powershell
adb kill-server
adb start-server
adb devices -l
```

**Resultado bom:** uma linha parecida com:

```text
XXXXXXXX    device transport_id:1
```

- **`device`** = conectado e autorizado.
- **`unauthorized`** = o celular **não** aceitou ainda; olhe a tela do aparelho ou **revogue** autorizações (Ajustes → Opções do desenvolvedor → **Revogar autorizações de depuração USB**) e reconecte.

**Resultado ruim:** lista vazia → vá para [Problemas e soluções](#parte-9--problemas-e-soluções).

---

## Parte 5 — Por que no WSL o `adb devices` às vezes fica vazio

Quando você roda `adb` **dentro do WSL** sem nada configurado, o Linux **inicia um servidor ADB próprio** na porta 5037 **dentro do WSL**. Esse servidor **não tem acesso ao USB** que está ligado no Windows.

**Sintoma que vimos no projeto:** no WSL aparecia `daemon started successfully` e em seguida **`no devices/emulators found`**, enquanto no **Windows** o mesmo aparelho aparecia como **`device`**.

### 5.1 Duas formas corretas de instalar o APK

**Forma A — Só Windows (recomendada para instalar)**

1. Com `adb devices` mostrando `device` no PowerShell.
2. Instale o APK usando o caminho de rede para a pasta do WSL (ajuste **Ubuntu** se sua distro tiver outro nome):

```powershell
adb install -r "\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan_Cursor\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
```

- **`-r`** = reinstalar por cima sem desinstalar dados (quando possível).

**Forma B — WSL falando com o ADB do Windows**

No **terminal WSL**, **antes** de qualquer comando `adb`:

```bash
export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf | awk '{print $2}'):5037
adb devices -l
```

Você deve ver o **mesmo** aparelho que o Windows vê. Aí pode rodar `adb install -r` com o caminho Linux do APK.

---

## Desenvolvimento no aparelho sem Expo Go via USB e Metro

Use este fluxo quando precisar de **hot reload** (ou recarregar o JS) no **telefone físico** sem abrir o **Expo Go**. O Expo instala um **APK de debug** gerado pelo projeto e liga-o ao **Metro** na máquina de desenvolvimento.

### Pré-requisitos

- Mesma preparação do telefone e do **ADB** das **Partes 2 a 5** (depuração USB, `adb devices` = `device` no Windows quando aplicável).
- No **WSL** (onde corre o Gradle): Node.js 20+, **JDK 17+**, **Android SDK** com `ANDROID_HOME` e licenças aceites (`sdkmanager --licenses`).
- Na **primeira vez**, o comando pode demorar (download de dependências Gradle). Se a pasta `apps/mobile/android/` ainda não existir, o `expo run:android` costuma fazer **prebuild** automático; se o CLI pedir, rode antes `npx expo prebuild --platform android` em `apps/mobile`.

### Metro acessível pelo USB (recomendado com cabo)

Com o **servidor ADB no Windows** (USB ligado ao PC) e o **Metro no WSL**, o telefone precisa de alcançar a porta do bundler:

1. No **WSL**, aponte o `adb` do Linux para o daemon do Windows (igual à **Forma B** da Parte 5):

```bash
export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf | awk '{print $2}'):5037
adb reverse tcp:8081 tcp:8081
```

2. Se o Metro usar **outra porta** (ex.: 8082), repita com essa porta: `adb reverse tcp:8082 tcp:8082`.

3. Suba o **Metro** (num terminal), a partir da **raiz do monorepo** ou de `apps/mobile`:

```bash
cd ~/projetos/Bot_Pan_Cursor
npm install
cd apps/mobile
npx expo start
```

(use `npx expo start --lan` e `REACT_NATIVE_PACKAGER_HOSTNAME` se estiver usando Wi‑Fi em vez de reverse; detalhes em [apps/mobile/README.md](../../../apps/mobile/README.md)).

4. Noutro terminal WSL (com o mesmo `ADB_SERVER_SOCKET` se usar `adb` a partir do WSL), instale e abra o **debug** no aparelho:

```bash
export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf | awk '{print $2}'):5037
cd ~/projetos/Bot_Pan_Cursor/apps/mobile
npx expo run:android
```

Ou, na **raiz** do repositório (com o Metro já rodando em outro terminal): `npm run dev:mobile:android:usb`.

O ícone no celular é o da **app Vita Guard** (ou variante **paralelo**), **não** o Expo Go. Para alterações em `.env` usadas pelo `app.config.ts`, **reinicie o Metro**; em muitos casos **não** é preciso reinstalar o APK de debug.

## Parte 6 — Preparar o projeto para “embutir” a URL no APK (**somente Fluxo B — release**)

O APK de **release** leva o JavaScript **já empacotado**. A URL do backend (ex.: `https://panico.franca.sp.gov.br/api`) deve estar certa **antes** de compilar.

1. No projeto, abra o arquivo **`apps/mobile/.env`** (crie a partir de **`apps/mobile/.env.example`** se ainda não existir).
2. Confira pelo menos:
   - `EXPO_PUBLIC_API_BASE_URL=...` (base da API com **`/api`** se usar o Nginx do repositório).
   - `EXPO_PUBLIC_APP_CHANNEL=...`
3. Salve o arquivo.

**Observação:** depois de mudar o `.env`, é preciso **gerar o APK de novo** para a mudança valer dentro do app.

---

## Parte 7 — Compilar o APK (WSL, passo a passo)

**Somente Fluxo B (APK release):** estes passos geram `app-release.apk` com JavaScript embutido; não substituem o desenvolvimento com Metro da seção [Desenvolvimento no aparelho sem Expo Go via USB e Metro](#desenvolvimento-no-aparelho-sem-expo-go-via-usb-e-metro).

**Pré-requisitos no WSL:** Node.js 20+, JDK 17+, Android SDK (`ANDROID_HOME`), aceite de licenças (`sdkmanager --licenses`).

1. Abra o **terminal Ubuntu (WSL)** — **não** use o caminho `\\wsl$\...` no PowerShell para rodar `npm install` do projeto no Linux (isso pode dar erro de pilha / lentidão extrema).
2. Vá até a pasta do repositório no **Linux**:

```bash
cd ~/projetos/Bot_Pan_Cursor
```

3. Dê permissão de execução ao script (uma vez):

```bash
chmod +x scripts/build-mobile-apk.sh
```

4. Gere o APK **mainline** (lê o `.env` automaticamente se existir):

```bash
./scripts/build-mobile-apk.sh mainline
```

O script executa, em ordem: `expo prebuild --platform android --clean` e `./gradlew assembleRelease`.

5. Ao terminar, o arquivo costuma estar em:

```text
apps/mobile/android/app/build/outputs/apk/release/app-release.apk
```

(Se o nome for ligeiramente diferente, abra essa pasta no Explorer via `\\wsl$\...` e confira.)

---

## Parte 8 — Instalar no celular (recapitulando)

1. Confirme `adb devices` = **`device`** no **Windows**.
2. Rode o `adb install -r` com o caminho do APK (**Parte 5**).
3. No celular, abra o app **Vita Guard** (ou o nome exibido no launcher).

Neste modo **não** é necessário: Expo Go, QR code, Metro, nem internet só para abrir o app (a internet só entra se o **seu backend** for na nuvem e o aparelho precisar alcançá-lo).

---

## Parte 9 — Problemas e soluções

Esta seção reúne **dificuldades reais** encontradas neste projeto e outras comuns.

### 9.1 No WSL: `no devices/emulators found`, mas no Windows aparece `device`

**Causa:** ADB dentro do WSL ≠ USB no Windows.  
**Solução:** instalar pelo **Windows** com `\\wsl$\...` ou exportar **`ADB_SERVER_SOCKET`** (Parte 5.1).

---

### 9.2 Depuração USB ligada, mas **não aparece** o pop-up “Permitir depuração?”

Possíveis causas:

- **Driver** não instalado no Windows (Gerenciador de dispositivos mostra “?” ou “dispositivo desconhecido”). Instale o driver do **fabricante** ou o **Google USB Driver** (via Android Studio → SDK Manager).
- **Cabo** só de carga ou **porta USB** ruim — trocar.
- **Revogar autorizações** e reconectar (Parte 2.4).
- Modo USB só **carregar** — mudar para **MTP** (Parte 2.3).

---

### 9.3 PowerShell: `npm` não é reconhecido

Instale **Node.js LTS** para Windows e **feche e abra** o PowerShell. Confira `node -v`.

---

### 9.4 PowerShell: não pode carregar `npm.ps1` (política de execução)

**Solução recomendada:**

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

Alternativa: usar `npm.cmd` em vez de `npm`.

---

### 9.5 PowerShell em `\\wsl$\Ubuntu\...`: `npm install` → “Maximum call stack size exceeded”

**Causa:** rodar `npm` do **Windows** em cima da pasta do projeto que está no **disco do Linux** via rede (`\\wsl$\`) é instável.  
**Solução:** rode `npm`/`expo`/`gradle` no **terminal WSL** com caminho `/home/.../Bot_Pan_Cursor`. Para **Metro** no Windows, copie o projeto para `C:\...` ou use só WSL.

---

### 9.6 Expo Go: `java.io.IOException: fail to download remote update`

Isso é típico do **fluxo com Expo Go + Metro** (rede, firewall, hotspot sem internet). **Não se aplica** ao fluxo deste guia (APK release sem Expo Go). Se você migrou para APK e ainda vê isso, provavelmente ainda abriu o projeto no **Expo Go** por engano — abra o ícone do **Vita Guard** instalado.

---

### 9.7 Gradle / Android Studio: “incompatible SDK version”

O React Native 0.81 (Expo 54) espera **Android SDK Platform 36** e **Build-Tools 36.x**. Instale pelo **SDK Manager** do Android Studio e sincronize de novo.

---

### 9.8 Hotspot do Windows sem internet no celular

O APK não precisa de Metro; para **chamar API na internet**, o celular precisa de **rota/DNS** até o servidor. Hotspot **sem internet** só serve para tráfego local (ex.: testar backend no próprio PC com IP do hotspot).

---

### 9.9 DNS interno: `api.panico...` com `NXDOMAIN`

Significa que o nome **não existe** na zona DNS consultada. É assunto de **infraestrutura** (criar registro **A**/**CNAME**). O app deve usar uma URL que **exista** e responda.

---

### 9.10 Túnel Expo (`ngrok tunnel took too long to connect`)

Rede corporativa ou sem saída para o serviço de túnel. Para **APK**, não use túnel; use o fluxo deste guia.

---

## Parte 10 — Onde ler mais no repositório

- `apps/mobile/README.md` — visão geral do app, Expo, LAN, `panico.franca.sp.gov.br` e `/api`.
- `scripts/build-mobile-apk.sh` — script usado neste guia.
- `docker/proxy/nginx.conf` — como a API fica em **`/api`** no host HTTPS.
- [LOG retroativo de tentativas e problemas (abril/2026)](../problemas-e-solucoes/mobile/LOG_TENTATIVAS_2026-04-15_MOBILE_EXPO_APK_USB.md) — tabela das dificuldades já vividas neste projeto e soluções.

---

## Glossário rápido

| Termo | Significado |
|-------|-------------|
| **APK** | Pacote instalável do aplicativo Android. |
| **ADB** | “Android Debug Bridge”: programa para listar/instalar/debugar o celular pelo USB (ou rede). |
| **WSL** | “Windows Subsystem for Linux”: Linux dentro do Windows. |
| **Metro** | Servidor de desenvolvimento que envia o JavaScript “ao vivo” — **não** usado após instalar o APK de **release** deste guia. |
| **Expo Go** | App da loja para **testar** projetos Expo com QR code — **não** necessário para o fluxo deste guia. |
