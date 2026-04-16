# LOG de tentativas — Mobile (Expo), APK, USB, ADB, rede e DNS

**Módulo:** Mobile (Bot_Pan_Cursor — `apps/mobile`)  
**Período coberto (retroativo):** conversas e ações de **abril/2026** até **15/04/2026**  
**Objetivo do log:** registrar dificuldades reais e soluções para evitar retrabalho e orientar infra/apoio.

**Legenda:** ✅ solução aplicada ou validada · ⚠️ contorno · ❌ abordagem descartada ou não aplicável ao objetivo final

---

## 1. Política de stack: Flutter vs React/Node

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| App inicial em Flutter | Linha da empresa exige **TypeScript / React / Node** (Next + Nest no monorepo). | ✅ **Substituir** o módulo `apps/mobile` por **Expo + React Native + TypeScript** no repositório **Bot_Pan_Cursor**; manter documentação de build alinhada a **Gradle local** (semelhante ao aprendizado do `simp_bot_pan`). |

---

## 2. Paralelismo de repositório e branch

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| Duas vertentes de desenvolvimento | Necessidade de trabalhar em paralelo ao `Bot_Pan`. | ✅ Criar **`Bot_Pan_Cursor`** e branch **`vertente_cursor`**; documentar que o **mesmo remoto** pode exigir **branches** distintas para não misturar releases. |

---

## 3. Dois APKs no mesmo aparelho (flavors) e rastreio no Nest

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| Dois builds convivendo no celular | Testar duas linhas sem sobrescrever o mesmo `applicationId`. | ✅ **Flavors Android** `mainline` / `paralelo` (`com.vitaguard.mobile` vs `com.vitaguard.mobile.paralelo`); defines **`API_BASE_URL`**, **`APP_CHANNEL`**, **`APP_VARIANT`** no prebuild. |
| Distinguir tráfego no backend | Diagnóstico quando os dois apps falam com o mesmo Nest. | ✅ Middleware **`X-App-Channel`** → `request.appChannel`; filtro de exceções loga `ch=...` quando presente. |

---

## 4. Expo Go + Metro + rede (desenvolvimento)

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| QR code com `exp://172.21.x.x` não abre no celular | **172.21.x** costuma ser o **Windows visto pelo WSL**; o celular na Wi‑Fi/hotspot **não roteia** para esse IP como se fosse o PC na LAN. | ✅ Usar **`REACT_NATIVE_PACKAGER_HOSTNAME`** com o **IPv4 real** da interface que o celular alcança (ex.: Wi‑Fi `192.168.x.x` ou hotspot **`192.168.137.1`**). |
| **`ngrok tunnel took too long to connect`** | Rede corporativa / sem saída / instabilidade do túnel Expo. | ⚠️ **Não depender do túnel** nesse ambiente; preferir **LAN** ou **APK release** (§6). |
| Hotspot Windows **sem internet** no celular | Dúvida se o Expo Go precisa de internet para o bundle. | ✅ O bundle de dev vem do **Metro no PC** na LAN do hotspot; **não** precisa de internet para isso. Se o Metro roda **só no WSL**, pode ser preciso **Metro no Windows** ou **`netsh portproxy`** (tráfego chega no Windows primeiro). |
| **`java.io.IOException: fail to download remote update`** | Expo Go não baixa manifesto/bundle (Metro inacessível) ou tentativas de update remoto. | ✅ Para quem migrou para **APK release**, abrir o **app instalado**, não o Expo Go; em `app.config` foi definido **`updates.enabled: false`** para reduzir OTA sem projeto na nuvem. Reiniciar Metro após mudar config (fluxo Expo Go). |

---

## 5. Windows: Node, PowerShell e caminho `\\wsl$\`

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| `npm` não reconhecido no PowerShell | Node não no PATH ou só instalado no WSL. | ✅ Instalar **Node.js LTS para Windows** e reabrir o terminal; validar `node -v` / `npm -v`. |
| **`npm.ps1` não pode ser carregado** (ExecutionPolicy) | PowerShell bloqueia scripts. | ✅ `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser` ou usar **`npm.cmd`**. |
| **`npm install` → Maximum call stack size exceeded** com `pwd` em **`\\wsl$\Ubuntu\...`** | `npm` do Windows em cima do sistema de ficheiros Linux via rede (9p) é **instável**. | ✅ Rodar **`npm` / `expo` / `gradle`** no **WSL** com caminho **`/home/...`**; ou copiar o projeto para **`C:\`** se for obrigatório usar Node só no Windows. |

---

## 6. Decisão de fluxo principal de teste no aparelho (alinhado ao simp_bot_pan)

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| Dependência de Expo Go + Metro em rede difícil | Quer testar como no **simp_bot_pan** (USB, APK). | ✅ **Fluxo recomendado:** `expo prebuild` + **`./gradlew assembleRelease`** (`scripts/build-mobile-apk.sh`); **`adb install -r`** pelo **Windows** ou WSL com **`ADB_SERVER_SOCKET`** para o daemon no Windows. **Sem Metro** após instalar o release. |

---

## 7. ADB: WSL vs Windows (USB no Windows)

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| **`adb devices` vazio no WSL**, **`device` no Windows** | No WSL, `adb` inicia **outro** servidor em `5037` **dentro** da VM; não vê o USB do host. | ✅ **Instalar APK pelo PowerShell:** `adb install -r "\\wsl$\...\app-release.apk"` **ou** no WSL: `export ADB_SERVER_SOCKET=tcp:$(grep -m1 nameserver /etc/resolv.conf \| awk '{print $2}'):5037` antes de `adb`. |
| Depuração USB sem pop-up RSA | Driver, cabo, modo só carregar, ou política do fabricante. | ⚠️ MTP/PTP, **revogar autorizações USB**, driver OEM / Google USB Driver, outra porta USB. |
| **`usbipd`** (histórico do projeto) | Quando o USB precisa ser “do” Linux. | ⚠️ Modo avançado; para este repo o padrão costuma ser **ADB no Windows + socket no WSL** ou só **ADB no Windows**. |

---

## 8. Backend / Docker / HTTPS `panico.franca.sp.gov.br`

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| App não alcançava endpoint público | Confusão entre porta do **backend** no compose (**3790**), **Nginx** e URL no mobile. | ✅ Nginx (`docker/proxy/nginx.conf`): API sob **`/api/`**; health em **`/health`**. Base do mobile: **`https://panico.franca.sp.gov.br/api`**. |
| **`listen 443`** no contentor mas **sem mapear 443** no host | `docker-compose` só expunha `3790:3790`; tráfego HTTPS padrão não chegava. | ✅ Acrescentar **`443:443`** no serviço **proxy** (verificar conflito com outro serviço na mesma máquina). |
| **`dig api.panico.franca.sp.gov.br` → `NXDOMAIN`** | Subdomínio **api** não existia na zona consultada. | ⚠️ Ajuste de **DNS** pela infra ou usar só o host **`panico.franca.sp.gov.br`** com path **`/api`** até existir registro dedicado. |
| **`dig panico...` → `172.21.28.255`** | IP privado; **.255** suspeito como host HTTP — possível registo ou rota a validar com infra. | ⚠️ Validar com **infra/DNS** e testar **`curl`** a partir da rede onde o cliente roda. |

---

## 9. Variáveis de ambiente no mobile (`.env` e build)

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| App mostrava só `http://127.0.0.1:3001` | Defaults do `app.config` sem `.env`. | ✅ Criar **`apps/mobile/.env`** com **`EXPO_PUBLIC_API_BASE_URL`**, **`EXPO_PUBLIC_APP_CHANNEL`**, **`APP_VARIANT`**; reiniciar Metro em dev; **rebuild** do APK após mudanças. |
| Script de APK não lia `.env` | Variáveis só manuais. | ✅ `scripts/build-mobile-apk.sh` passou a **fonte** `apps/mobile/.env` e a derivar **`API_BASE_URL`** de **`EXPO_PUBLIC_API_BASE_URL`** quando necessário. |

---

## 10. Android SDK / Gradle

| Item | Situação | Solução / decisão |
|------|-----------|-------------------|
| **`incompatible SDK version`** (Java/Android) | RN 0.81 / Expo 54 pedem **compileSdk 36** e build-tools **36.x**. | ✅ Instalar **API 36** e **Build-Tools 36** no Android Studio / `sdkmanager`. |

---

## 11. Documentação criada a partir deste arcabouço

| Entrega | Caminho |
|---------|---------|
| Guia longo (leigos + passo a passo) | `docs/03-compilacao/mobile/GUIA_COMPILACAO_INSTALACAO_APK_SEM_EXPO_GO.md` |
| Guia rápido (técnico) | `docs/06-guias-rapidos/mobile/APK_RELEASE_USB_ADB.md` |
| Índices | `docs/03-compilacao/mobile/LEIA-ME.md`, `docs/06-guias-rapidos/mobile/LEIA-ME.md` |

---

## 12. Próximas linhas de registro (sugerido)

Quando surgir nova falha:

1. Copiar **comando exato**, **mensagem de erro** e **ambiente** (Windows / WSL / modelo do celular).  
2. Acrescentar **nova secção** neste ficheiro ou criar `LOG_TENTATIVAS_YYYY-MM-DD_*.md` na mesma pasta e linkar aqui no `README.md` desta pasta.

---

**Última atualização:** 2026-04-15
