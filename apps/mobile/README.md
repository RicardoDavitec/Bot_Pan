# Vita Guard — Mobile (Expo + React Native + TypeScript)

Stack alinhada à política interna: **TypeScript**, **React (React Native)**, **Node.js** (tooling npm), integração com **Nest**; a camada **Next.js** permanece no app `apps/web` (painel/admin).

## App (Expo Router)

O fluxo completo do repositório **Bot_Pan** foi integrado aqui: **login/cadastro**, separador **Pânico** (botão visível ou **modo camuflado** “Pedidos rápidos” / pizzaria), **Alertas recebidos**, **Contatos**, **Histórico**, **Meus dados** com **Modo discreto** (persistido em `AsyncStorage`, ver `lib/settings.ts`). Entrada: **`index.js`** → `expo-router/entry`; rotas em `app/`. A base da API e o cabeçalho **`X-App-Channel`** vêm de `app.config.ts` / `.env` (`EXPO_PUBLIC_API_BASE_URL`, `EXPO_PUBLIC_APP_CHANNEL`).

### Não confundir com o mock HTML

- **`npm run dev:mock`** abre só o arquivo estático **`public/index.html`** (porta **3002**). Tem aviso em faixa amarela no topo: **não é o app Expo**.
- Se aparecerem telas antigas com texto tipo “Servidor comum (Nest)” / “Mock estático legado”, isso era o **`App.tsx` antigo** (já removido). **Solução:** na pasta `apps/mobile` rode **`npx expo start --clear`**, feche o Expo Go e volte a abrir o projeto; se você usa **APK**, gere e instale de novo após `git pull`.

## Requisitos

- Node.js ≥ 20  
- **JDK 17 ou 21** (Gradle / AGP do React Native 0.81; evite JDK 8)  
- **Android SDK** com **`ANDROID_HOME`** e licenças aceitas  
- **Obrigatório para build nativo (prebuild / Gradle):** com Expo 54 + RN 0.81, o template usa **compileSdk 36**, **targetSdk 36** e **Build-Tools 36.x** (ver `node_modules/react-native/gradle/libs.versions.toml`). Se o Android Studio acusar **incompatible SDK version**, instale no **SDK Manager** a plataforma **Android API 36** e **Android SDK Build-Tools 36** (e atualize o Android Studio se a API 36 não aparecer na lista).  
- Para desenvolvimento: Android Studio ou dispositivo com USB debugging  

### HTTPS `panico.franca.sp.gov.br` (Docker / Nginx)

No repositório, o **Nginx** (`docker/proxy/nginx.conf`) expõe:

| URL | Destino |
|-----|--------|
| `https://panico.franca.sp.gov.br/health` | Health do Nest (`/health`) |
| `https://panico.franca.sp.gov.br/api/...` | API Nest sem o prefixo `/api` no container (ex.: `/api/users` → backend `/users`) |
| `https://panico.franca.sp.gov.br/` | Frontend |

No **mobile**, defina **`EXPO_PUBLIC_API_BASE_URL=https://panico.franca.sp.gov.br/api`** (ver `.env.example`). Chamadas como `GET /users` devem usar a base **`…/api`** → URL final `https://panico.franca.sp.gov.br/api/users`.

O `docker-compose` publica o proxy em **`443`** e **`3790`**. Se no servidor **443** estiver ocupado por outro serviço, ajuste o mapeamento ou use um balanceador à frente. Teste no servidor: `curl -fsS https://127.0.0.1/health -k` (ou com o certificado confiável) após `docker compose up`.

**Nota:** o celular precisa **resolver DNS** e **atingir** o IP onde o `443` do proxy escuta (rede/VPN/DNS internos). Hotspot **sem internet** não resolve nomes públicos sozinho.

### Dispositivo USB, ADB no Windows e VS Code no WSL

O cabo USB fica no **Windows**; o **VS Code** e o **Metro (Expo)** costumam rodar no **WSL**. O ADB precisa de um caminho coerente entre “quem enxerga o USB” e “quem envia comandos”.

#### Modo A (recomendado): servidor ADB no Windows, cliente no WSL

1. **Windows:** instale o [Android Platform Tools](https://developer.android.com/tools/releases/platform-tools) (ou Android Studio). Com o aparelho em depuração USB, no **PowerShell** ou **cmd**:

   ```text
   adb kill-server
   adb -a nodaemon server start
   ```

   Deixe esse servidor ativo (ou use o serviço padrão do Android Studio).

2. **IP do host Windows visto pelo WSL:** no WSL, em geral é o primeiro `nameserver` de `/etc/resolv.conf` (ex.: `172.21.0.1` ou `172.22.208.1`). Esse IP serve para **falar com o ADB no Windows**, não para o celular abrir o Metro na Wi‑Fi.

3. **WSL (cada terminal / VS Code integrado):**

   ```bash
   export ADB_SERVER_SOCKET=tcp:IP_DO_WINDOWS:5037
   adb devices -l
   ```

   Esperado: uma linha `device` com serial e `usb:` (transporte USB no lado Windows). Se aparecer `unauthorized`, aceite a depuração no aparelho.

4. **`adb reverse` para o Metro (Expo Go ou APK de debug com `expo run:android`):** no **mesmo** shell WSL onde `ADB_SERVER_SOCKET` está definido:

   ```bash
   adb reverse tcp:8081 tcp:8081
   # se o Expo usar 8082:
   adb reverse tcp:8082 tcp:8082
   ```

   O encaminhamento liga a porta do **localhost do aparelho** à porta do **host onde o Metro escuta** (via servidor ADB no Windows). Suba o Metro no WSL e use no Expo Go `exp://127.0.0.1:8081` (ou a porta que o terminal mostrar).

5. **`adb devices -l`:** útil para ver **serial**, **modelo**, **transport** (`usb` vs `host`) e confirmar que o WSL está falando com o mesmo daemon que controla o USB no Windows.

#### Modo B: `usbipd` (USB “passado” para o WSL)

Use quando for **obrigatório** que o Linux (WSL) seja dono da interface USB (ferramentas que só aceitam ADB local no Linux, flash em massa, etc.):

1. **Windows:** instale **usbipd-win** e liste dispositivos (`usbipd list` ou `usbipd wsl list`, conforme a versão).
2. **Anexe** o aparelho ao WSL (ex.: `usbipd wsl attach --busid <BUSID>` — confira o comando na [documentação atual](https://learn.microsoft.com/pt-br/windows/wsl/connect-usb)).
3. **Dentro do WSL:** carregue o driver virtual USB indicado na doc (ex.: `vhci-hcd` / `vhci_hcd`), depois `adb devices -l` com o **adb instalado no Linux** (pacote `adb` ou SDK no WSL), **sem** `ADB_SERVER_SOCKET` — o daemon `adb` roda no próprio WSL e usa o USB redirecionado.

Documentação oficial Microsoft sobre USB no WSL: [Conectar dispositivos USB](https://learn.microsoft.com/pt-br/windows/wsl/connect-usb).

**Resumo:** no dia a dia com Expo/VS Code, o **Modo A** costuma bastar: USB no Windows, ADB servidor no Windows, `ADB_SERVER_SOCKET` no WSL + `adb reverse` para o bundler. O **Modo B** (`usbipd`) é o que costuma ser usado quando é preciso **promover a interface USB** para dentro do WSL.

## Desenvolvimento

```bash
cd apps/mobile
npm install
cp .env.example .env
# edite .env (EXPO_PUBLIC_API_BASE_URL = URL do Nest que o celular alcança)
npm run start
# em outro terminal: npm run android   (emulador ou device)
```

**Sem Expo Go (recomendado no aparelho físico):** `npm run android` corresponde a `expo run:android`, que compila/instala um **APK de debug** no celular via **ADB** e liga ao **Metro** — não abre o Expo Go; o ícone é o da app Vita Guard. No WSL, configure `ADB_SERVER_SOCKET` e `adb reverse` como na seção [Dispositivo USB, ADB no Windows e VS Code no WSL](#dispositivo-usb-adb-no-windows-e-vs-code-no-wsl). Guia completo (dois fluxos: dev com Metro vs release): [GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md](../../docs/03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md#desenvolvimento-no-aparelho-sem-expo-go-via-usb-e-metro).

O arquivo **`.env`** (não versionado) alimenta `app.config.ts`: `EXPO_PUBLIC_API_BASE_URL` e `EXPO_PUBLIC_APP_CHANNEL` aparecem na tela e em `expo.extra`. **Reinicie o Metro** após alterar `.env`.

### Windows: não rode `npm` em `\\wsl$\...`

Com o PowerShell em `\\wsl$\Ubuntu\home\...`, o **npm do Windows** acessa o disco do Linux por rede (9p). Isso costuma quebrar o instalador (ex.: **`Maximum call stack size exceeded`**, loops, performance péssima).

**Faça uma destas opções:**

1. **Só WSL** — abra o terminal integrado Ubuntu e use o caminho **Linux**:

   ```bash
   cd /home/wsl/projetos/Bot_Pan_Cursor/apps/mobile
   npm install
   npx expo start --lan
   ```

   Para o hotspot `192.168.137.1`, exporte antes: `export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.137.1`. Se o celular não conectar, use **Metro no Windows** com cópia em disco `C:\` (abaixo) ou **portproxy** (seção de hotspot acima).

2. **Só Windows** — copie ou clone o repositório para uma pasta **NTFS** (ex.: `C:\projetos\Bot_Pan_Cursor`), abra o PowerShell **nessa** pasta e rode `npm install` / `npx expo start --lan` aí.

### Expo Go não abre após o QR code (WSL / IP / porta)

Sintomas comuns: colar `exp://172.21.x.x:8082` e o app não carrega, ou “could not connect”.

1. **`172.21.x.x` (ex.: 172.21.0.1)** costuma ser o **host Windows visto de dentro do WSL**, não o IP da sua Wi‑Fi. O **celular na mesma rede Wi‑Fi** em geral **não roteia** até esse endereço. Por isso o Expo Go falha mesmo com URL “certa” no terminal.

2. **Túnel (`npm run start:tunnel`)** — quando **funciona**, dispensa IP LAN. Se aparecer **`ngrok tunnel took too long to connect`**, o túnel do Expo/ngrok **não conseguiu sair** da sua rede (firewall corporativo, proxy, bloqueio de saída, instabilidade). Nesse caso **não insista no túnel**; use LAN / hotspot (itens 3 em diante) ou Metro no Windows.

3. **LAN com IP real do Windows (recomendado no WSL quando o túnel falha):** no Windows, `ipconfig` → IPv4 do **Wi‑Fi** ou **Ethernet** da **mesma rede** que o celular (ex.: `192.168.x.x`, **não** `172.21.x.x`). Depois:

   ```bash
   export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.SEU.IP
   npm run start:lan
   ```

   Ou, na raiz do monorepo: `./scripts/expo-start-wsl-lan.sh` (o script exige a variável já exportada).

   O QR code deve usar esse IP, **não** `172.21.0.1`.

#### Caminho 1 com hotspot do Windows (celular **sem** internet)

O aparelho só precisa alcançar o **Metro na LAN do hotspot**; **não** é obrigatório ter internet móvel nem internet no hotspot para o Expo Go carregar o bundle local.

1. **Descobrir o IP do PC na rede do hotspot**  
   No **Windows**, `ipconfig` e localize o adaptador do **hotspot móvel** (nomes comuns: “**Hotspot móvel**”, “**Wi‑Fi Direct Virtual Adapter**”, “**Local Area Connection\*** …”). Anote o **IPv4** — muitas vezes é **`192.168.137.1`** (rede `192.168.137.0/24`). **Esse** é o valor de `REACT_NATIVE_PACKAGER_HOSTNAME`, não o `172.21.x` do WSL.

2. **Evitar rota pelo 4G**  
   No Android, **desative dados móveis** durante o teste (o celular pode tentar sair por 4G e ignorar o hotspot para parte do tráfego).

3. **Subir o Metro no WSL** (Caminho 1):

   ```bash
   export REACT_NATIVE_PACKAGER_HOSTNAME=192.168.137.1   # use o IPv4 do seu hotspot
   cd ~/projetos/Bot_Pan_Cursor/apps/mobile
   npm run start:lan
   ```

4. **Firewall do Windows**  
   Permita **TCP de entrada** na porta do Metro (**8081** ou a que o terminal mostrar) para redes **Privadas** (o perfil do hotspot costuma ser privado).

5. **Se o Expo Go não conectar ao `exp://192.168.137.1:8081`**  
   O tráfego do celular chega ao **Windows**; o Metro pode estar só dentro da **VM do WSL2**, sem encaminhamento automático dessa interface. Nesse caso use **uma** das opções:
   - **5a (mais simples):** subir o Metro no **PowerShell do Windows** em `\\wsl$\…\Bot_Pan_Cursor\apps\mobile` com `npx expo start --lan` (o QR já sai com o IP do hotspot); ou  
   - **5b:** no Windows **PowerShell como Administrador**, encaminhar a porta do hotspot para o WSL (troque a porta e o IP do WSL conforme `wsl hostname -I`):

   ```text
   netsh interface portproxy add v4tov4 listenaddress=0.0.0.0 listenport=8081 connectaddress=IP_DO_WSL connectport=8081
   ```

   Depois confira com `netsh interface portproxy show all`. Com o Metro rodando no WSL em `0.0.0.0:8081`, o celular no hotspot passa a alcançar o bundler.

6. **Metro rodando no Windows (PowerShell):** abra `\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan_Cursor\apps\mobile` (ajuste distro/caminho), `npm install`, `npx expo start --lan`. O CLI costuma detectar sozinho o IP **Wi‑Fi** / hotspot correto para o QR code.

7. **USB + `adb reverse` (sem Wi‑Fi para o bundler):** com o cabo e depuração USB:

   ```bash
   adb reverse tcp:8081 tcp:8081
   ```

   Suba o Metro na porta **8081** (padrão) ou faça reverse da mesma porta que o Expo mostrar. No Expo Go, tente abrir `exp://127.0.0.1:8081` (ou a porta que estiver em uso).

8. **Porta 8082:** o Metro do Expo usa **8081** por padrão. Se algo ocupar 8081, o CLI pode subir em **8082**; nesse caso o `adb reverse` e o URL manual precisam usar **a mesma porta** que o terminal indicar.

9. **Firewall no Windows:** para LAN ou WSL→telefone, costuma ser necessário permitir **TCP de entrada** na porta do Metro (**8081** ou a que o Expo mostrar) para **Node** / **WSL** / **vEthernet (WSL)**. O túnel ngrok usa **saída** HTTPS; se a empresa bloquear, o erro de timeout aparece.

10. **Expo Go desatualizado:** o projeto usa **SDK 54**; instale a versão recente do **Expo Go** na loja (incompatível com SDK antigo no app).

### `java.io.IOException: fail to download remote update`

Esse texto costuma aparecer quando o **Expo Go** não consegue **baixar o manifesto/bundle** (servidor de desenvolvimento) ou quando alguma camada tenta **atualização “remota”** sem rede.

1. **Metro tem que estar acessível no celular** — mesmo IP/porta do QR (`exp://192.168.x.x:8081`). No Chrome do aparelho, teste `http://MESMO_IP:8081` (deve responder algo do Metro). Se não abrir, é rede/firewall/WSL (veja itens acima).
2. **Hotspot sem internet** — o bundle vem do **PC**, não da nuvem; mesmo assim, às vezes o Expo Go tenta falar com serviços externos. Dá para testar com **4G/Wi‑Fi com internet** só para descartar bloqueio.
3. **Limpar cache do projeto no Expo Go** — feche o app, em “Recently opened” remova o projeto e escaneie o QR de novo; ou limpe dados do Expo Go (último recurso).
4. O `app.config.ts` deste repo define **`updates.enabled: false`** para reduzir tentativas de **OTA/EAS Update** quando o projeto não usa updates na nuvem. Depois de mudar o config, **reinicie o Metro** e reabra o projeto no Expo Go.

Se o erro continuar, copie a **mensagem completa** do log (ou um print) — às vezes a linha de baixo indica se falhou o **Metro** ou outro host.

## Variantes de build (`APP_VARIANT`)

| Variante   | Pacote Android                    | Nome exibido            |
|-----------|-----------------------------------|-------------------------|
| `mainline` | `com.vitaguard.mobile`           | Vita Guard              |
| `paralelo` | `com.vitaguard.mobile.paralelo`  | Vita Guard (paralelo)   |

Ambas podem usar o **mesmo servidor Nest**; defina `API_BASE_URL` e `APP_CHANNEL` no momento do **prebuild** (valores vão para `expo.extra` e aparecem na tela inicial). Nas requisições HTTP futuras, envie o cabeçalho **`X-App-Channel`** igual a `appChannel`.

## Rodar **sem** Expo Go (APK + USB) — mesmo espírito do `simp_bot_pan`

O **Expo Go** só serve para desenvolvimento rápido com Metro. Para testar como no **`simp_bot_pan`** (APK instalado por **USB**, sem depender do app da loja nem do QR code):

1. **Defina a API** que vai **dentro do APK** (o JavaScript é empacotado no build; depois não precisa de Metro no PC):
   - Ajuste `apps/mobile/.env` (`EXPO_PUBLIC_API_BASE_URL`, etc.), **ou**
   - Exporte antes do script: `API_BASE_URL`, `APP_CHANNEL`, `APP_VARIANT`.
2. **Gere o release** (WSL ou máquina com Node + Android SDK):

   ```bash
   cd /caminho/para/Bot_Pan_Cursor
   chmod +x scripts/build-mobile-apk.sh
   ./scripts/build-mobile-apk.sh mainline
   # ou: npm run build:mobile:apk:mainline
   ```

   O script lê **`apps/mobile/.env`** (se existir), roda `expo prebuild --platform android --clean` e `./gradlew assembleRelease`.
3. **Instale no celular por USB** (servidor ADB no Windows + `ADB_SERVER_SOCKET` no WSL, se for o caso):

   ```bash
   adb install -r apps/mobile/android/app/build/outputs/apk/release/app-release.apk
   ```

   No Windows (PowerShell), se o `adb` for o do Android SDK e o APK estiver no disco do WSL:

   ```powershell
   adb install -r "\\wsl$\Ubuntu\home\wsl\projetos\Bot_Pan_Cursor\apps\mobile\android\app\build\outputs\apk\release\app-release.apk"
   ```

4. Abra o **Vita Guard** no aparelho — o bundle já está no APK; **não** precisa de Expo Go nem de Metro rodando.

**Observações**

- O nome do APK pode ser `app-release.apk` (confira a pasta `.../apk/release/`).
- **Debug com Metro sem Expo Go** exige **development build** (`expo-dev-client`) — outro fluxo. Para o que foi validado no `simp_bot_pan`, o melhor custo/benefício continua sendo **release + USB**.
- Se mudar `.env`, **rode o script de build de novo** para reempacotar o JS.

## Release APK (raiz do monorepo) — atalho

```bash
chmod +x scripts/build-mobile-apk.sh
API_BASE_URL=https://panico.franca.sp.gov.br/api APP_CHANNEL=paralelo ./scripts/build-mobile-apk.sh paralelo
npm run build:mobile:apk:mainline
```

Fluxo do script: `expo prebuild --platform android --clean` → `./gradlew assembleRelease`. Com `.env` já configurado, em geral basta `./scripts/build-mobile-apk.sh mainline`.

## Mock HTML legado

Referência visual em `public/index.html`:

```bash
npm run dev:mock
# http://127.0.0.1:3002/
```

## Design

Guia em `design/Guia de Design - Sistema Botão de Pânico.md`.
