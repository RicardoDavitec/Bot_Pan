---
id: OPS-001
tipo: operacao
titulo: Instalar e usar o SMS Gateway no chip Algar
status: rascunho
versao: 0.2.0
data: 2026-11-23
autor: Ricardo
classificacao: restrito
---
# Instalar e usar o SMS Gateway no chip Algar

Os elementos de código e a regra de escolha do canal estão em [ARQ-002](../02_arquitetura/arq_002_canal_sms_chip_algar.md).

> **Paliativo:** este runbook descreve o celular de consumo + USB + PC hospedeiro. Não é a arquitetura estável de missão crítica. O destino profissional (gateway SMS 4G IP Dual SIM, nobreak, webhook, failover e contingência nuvem) está em [ARQ-002 §12](../02_arquitetura/arq_002_canal_sms_chip_algar.md#12-arquitetura-alvo-profissional-gateway-sms-4g-ip).

## Quando usar

Use este runbook **enquanto o paliativo estiver ativo**: instalar o servidor de SMS no celular com chip Algar, ligá-lo ao painel e conferir usuário e senha. Também vale quando o teste de conexão deixa de alcançar o celular depois de um reconecte do cabo, após reboot do PC/celular, ou para instalar a automação de reconexão USB (`adb forward`).

## Pré-requisitos

- Celular Android 5.0 ou mais novo, com chip Algar Telecom ativo e com saldo ou plano de SMS. O aparelho desta estação é um Galaxy A04s (SM-A047M).
- Aplicativo **SMS Gateway** v1.78.3, pacote `me.capcom.smsgateway`, arquivo `app-release.apk`. Não usar `app-insecure.apk` nem o pacote `.aab`. O arquivo fica em `apps/android-sms-gateway/` nesta estação e não entra no Git. Origem: [release v1.78.3](https://github.com/capcom6/android-sms-gateway/releases/tag/v1.78.3).
- `adb` do Android SDK no Windows. Nesta estação o executável é `/mnt/c/android-sdk/platform-tools/adb.exe`. O WSL não tem `adb` no `PATH`.
- Painel em **Configurações do Sistema**, cartão **Canal de SMS**, com papel `OPERADOR` ou `ADMIN_MASTER`.
- Para o servidor `172.21.31.167` alcançar o celular enquanto ele estiver neste computador: cabo USB, encaminhamento `adb` da porta 8080 e `portproxy` dessa porta no **IP IPv4 atual** da estação (ex.: `172.21.200.54`). O firewall deste computador aceita TCP 8080 só a partir de `172.21.31.167`.

A senha do aplicativo não entra neste runbook. Ela aparece em **Ajustes → Local Server** no celular. A cópia local, fora do Git, está em `~/.secrets/sms-chip-algar.env`.

## Passos

### 1. Instalar o APK

Com o celular autorizado no `adb`:

```bash
/mnt/c/android-sdk/platform-tools/adb.exe devices -l
/mnt/c/android-sdk/platform-tools/adb.exe install -r apps/android-sms-gateway/app-release.apk
```

No celular, conceda enviar SMS. Com dois chips, conceda também o estado do telefone, para o aplicativo enxergar o SIM. Se o Play Protect bloquear, a instalação pede permissão para essa origem; volte a verificação depois de instalar.

Abra o SMS Gateway. Deixe **Cloud server** desligado. Ligue só **Local server**, porta **8080**, e toque em **Start service**. A tela passa a mostrar **Stop service** enquanto o servidor local está no ar. Retire a restrição de bateria deste aplicativo.

### 2. Anotar o acesso

Em **Ajustes → Local Server** o usuário desta instalação é `sms`. A senha é a da mesma tela. O chip Algar está no **SIM 1**.

O endereço que o aplicativo mostra no Wi-Fi do hotspot (`192.168.137.x`) não responde para o servidor. Enquanto o celular estiver neste computador, a URL do painel é o **IP IPv4 atual da placa Ethernet desta estação** na porta 8080 (não o IP do hotspot).

Exemplo validado nesta estação (o endereço DHCP pode mudar — confira com `ipconfig` no Windows):

```text
http://172.21.200.54:8080
```

Sem `/message` e sem usuário na URL. Se o teste do painel der “não respondeu a tempo” e `http://127.0.0.1:8080/health` no PC responder 200, quase sempre a URL do painel ou o `portproxy` ainda apontam para um IP antigo.

### 3. Abrir o caminho até o servidor

O encaminhamento USB some quando o celular reconecta ou o `adbd` reinicia. O `portproxy` do Windows (IP atual da estação `:8080` → `127.0.0.1:8080`) e a regra de firewall **BotPan SMS Gateway** (entrada TCP 8080 só de `172.21.31.167`) costumam persistir, mas o **listenaddress do portproxy precisa acompanhar o IP DHCP** da placa Ethernet. O que cai com frequência é o `adb forward`; o que quebrou em 23/11/2026 foi IP antigo `.50` no portproxy/painel enquanto a estação já estava em `.54`.

#### 3.1 Manual (emergência)

```bash
/mnt/c/android-sdk/platform-tools/adb.exe forward tcp:8080 tcp:8080
```

No próprio computador (PowerShell Windows), `http://127.0.0.1:8080/health` e `http://<IP-atual>:8080/health` precisam responder. Código 200 ou 500 indicam que o aplicativo atendeu. Tempo esgotado em `127.0.0.1` indica encaminhamento USB ou Local Server parado; tempo esgotado só no IP da estação indica `portproxy`/IP desatualizado. O 500 desse `/health` ocorre quando o aparelho está sem internet validada e não prova a senha.

Para recriar o portproxy no IP atual (PowerShell Admin):

```powershell
$ip = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like '172.21.200.*' }).IPAddress | Select-Object -First 1
netsh interface portproxy delete v4tov4 listenaddress=$ip listenport=8080
netsh interface portproxy add v4tov4 listenaddress=$ip listenport=8080 connectaddress=127.0.0.1 connectport=8080
```

#### 3.2 Automático (parte do funcionamento contínuo)

Enquanto o chip Algar depender deste computador hospedeiro, a **reconexão automática do caminho USB** é parte do funcionamento do servidor SMS — não um extra. Sem o `adb forward` (e URL/`portproxy` no IP atual), o backend em `172.21.31.167` não alcança o gateway.

| Camada | Persiste após reboot? | Quem restabelece |
|---|---|---|
| App SMS Gateway — Local Server :8080 | Não (precisa Start service / política de bateria) | Operador no celular |
| `adb forward tcp:8080` | Não | Watchdog Windows (tarefa agendada) |
| `portproxy` `<IP-atual>:8080` → `127.0.0.1:8080` | Parcial (quebra se o DHCP mudar o IP) | Recriar no IP atual; atualizar URL no painel |
| Firewall **BotPan SMS Gateway** | Sim | Já configurado nesta estação |
| URL no painel `http://<IP-atual>:8080` | Sim (se mantida alinhada ao IP) | Cartão Canal de SMS |

Scripts no repositório:

| Arquivo | Papel |
|---|---|
| `scripts/sms-gateway-adb-watchdog.ps1` | Loop: aparelho no `adb` → garante forward → checa `/health` → log |
| `scripts/install-sms-gateway-watchdog.ps1` | Registra a tarefa agendada no **logon do usuário Windows** |

##### Como instalar o watchdog (só PowerShell do Windows)

**Não use Bash do WSL** para a tarefa agendada: o `adb` e o Agendador de Tarefas são do Windows. O terminal Cursor/WSL pode *chamar* `powershell.exe`, mas a instalação oficial é no PowerShell nativo.

1. No Windows, abra **Windows PowerShell** (menu Iniciar → “Windows PowerShell”). Se a política de execução bloquear scripts, abra **como Administrador** só para esta instalação.
2. Confirme o celular no cabo e o USB debugging autorizado.
3. Execute (caminho WSL desta estação):

```powershell
Set-Location \\wsl.localhost\Ubuntu\home\wsl\projetos\Bot_Pan\scripts
Set-ExecutionPolicy -Scope Process Bypass
.\install-sms-gateway-watchdog.ps1
```

4. Confirme a tarefa:

```powershell
Get-ScheduledTask -TaskName 'BotPan-SMS-Gateway-AdbWatchdog' | Format-List TaskName, State
Get-Content $env:LOCALAPPDATA\Bot_Pan\logs\sms-gateway-adb-watchdog.log -Tail 20
```

Estado esperado: tarefa **Running** (ou **Ready** após o ciclo) e linhas de log com `Caminho ok` ou `Forward recriado`.

5. Remover a automação (se necessário):

```powershell
Unregister-ScheduledTask -TaskName 'BotPan-SMS-Gateway-AdbWatchdog' -Confirm:$false
```

Parâmetros desta instalação: serial `RX8W206PL5R`, `adb` em `C:\android-sdk\platform-tools\adb.exe`, intervalo 15 s. Para outro aparelho: `.\install-sms-gateway-watchdog.ps1 -Serial <SERIAL>`.

##### Após reboot / queda (checklist operacional)

| Evento | Ação automática | Ação manual restante |
|---|---|---|
| Queda/reconexão do cabo USB | Watchdog recria o `adb forward` em até ~15 s | Nenhuma, se o Local Server continuar no ar |
| Reboot do PC Windows | Tarefa sobe no logon e recria o forward | Logar no Windows; cabo + Local Server no celular |
| Reboot do celular | Watchdog espera o `adb` voltar e recria o forward | Abrir SMS Gateway → **Start service** (tela **Stop service**); USB debugging |
| `portproxy`/firewall apagados | Nenhuma | Refazer redirecionamento e regra (OPS §3.1 + infra local) |
| Ancoragem USB ligada no celular (adaptador `Remote NDIS` / `Ethernet 2` no Windows) | Nenhuma | Desligar **Ancoragem USB** no celular. Ela cria rota padrão pela rede 4G com a mesma prioridade da placa cabeada; a resposta ao servidor sai pelo celular e o teste do painel dá tempo esgotado (24/11/2026). Paliativo: `Set-NetIPInterface -InterfaceAlias 'Ethernet 2' -InterfaceMetric 9000` |

O watchdog **não** substitui cabo USB, USB debugging autorizado, Local Server ligado e restrição de bateria liberada.

> **Nota 24/11/2026:** o script usava parâmetro `$Args`, que no PowerShell conflita com a variável automática `$args` e fazia o watchdog registrar “nenhum aparelho” mesmo com USB ok. Corrigido para `$AdbArguments`. Reinicie a tarefa `BotPan-SMS-Gateway-AdbWatchdog` após `git pull` na estação (não exige rebuild Docker).

### 4. Gravar no painel

No cartão **Canal de SMS**:

| Campo | Valor desta instalação |
|---|---|
| Canal padrão | Chip Algar no celular |
| Enviar pelo celular com o chip Algar | marcado |
| URL do servidor no celular | IP atual da estação, ex. `http://172.21.200.54:8080` |
| Usuário | `sms` |
| Senha | a da tela Local Server, conferida com **Exibir senha** |
| Operadora do chip | Algar Telecom |
| Número do chip | o da linha, só para o operador reconhecer |
| Chip no aparelho | SIM 1 (chip principal) |
| Se o celular falhar, enviar pela Twilio | desmarcado até querer a alternativa |

Salve. O aviso confirma que a senha digitada foi gravada. No Ctrl+F5 o campo volta vazio: o sistema não devolve a senha. O texto cinza **Senha já gravada — preencha só para trocar** indica que existe senha no servidor. **Nenhuma senha está gravada** indica o contrário.

Senha em branco num salvamento seguinte não apaga a anterior. Para trocar, digite a nova, exiba e salve.

### 5. Testar

**Testar conexão com o celular** roda um **diagnóstico em etapas no servidor** Bot_Pan (não no navegador): (1) valida a URL, (2) `GET /health`, (3) `GET /devices` com usuário e senha. O painel mostra o resumo e a lista OK/Aviso/Falha de cada etapa. Senha vazia no formulário usa a já gravada.

| Resposta / etapa | Significado |
|---|---|
| Conexão aceita (url+health+auth OK) | Rede alcançável e credenciais válidas |
| Falha em `auth` (401/403) | Usuário ou senha. A primeira letra da senha desta instalação é **I maiúsculo**, não L minúsculo |
| Falha em `health` por tempo esgotado | IP DHCP antigo na URL/`portproxy`, USB/`adb forward`, Local Server ou firewall |
| Falha em `health` inalcançável | Porta, aplicativo parado ou rede entre `172.21.31.167` e a estação |
| Falha em `url` | URL vazia/inválida ou com usuário na URL |
| `/health` 500 (aviso) | Aparelho sem internet validada; o SMS do chip não depende disso |
| Endereço não é o SMS Gateway | 404 em `/health` ou `/devices` |

**Enviar SMS de teste** usa a configuração já gravada. Informe um celular brasileiro com DDD. No aplicativo, a aba **MESSAGES** mostra o item. Sucesso pelo chip não cita a Twilio.

## Verificação

No servidor, depois do pull e do `docker compose up -d --build` quando o código do canal mudar:

```bash
curl -fsS http://localhost:3690/health
```

No bloco `sms`: `deviceReady` verdadeiro com URL válida; `ready` verdadeiro quando há canal; `legacyTwilio` verdadeiro só enquanto a URL do chip está vazia e a Twilio segue no lugar. `deviceReady` não prova a senha. Quem prova a senha é o teste de conexão do painel.

Confira também a aba **MESSAGES** do aplicativo depois de um SMS de teste. Dois itens antigos para `+550000`, com falha **Invalid phone number**, são diagnósticos desta estação e não são envios do painel.

## Reversão

1. No painel, desmarque **Enviar pelo celular com o chip Algar**, ou mude o canal padrão para **Twilio (alternativa)** se a Twilio estiver ligada no servidor.
2. Salve. Com o chip desligado, a falha do celular não troca sozinha para a Twilio.
3. Para voltar ao comportamento anterior sem URL de chip, apague a URL, salve e mantenha a Twilio ligada no `.env` do servidor. Os SMS seguem pela Twilio enquanto a URL permanecer vazia.
4. No celular, **Stop service** encerra o servidor local. Desinstalar o pacote `me.capcom.smsgateway` tira o aplicativo. O encaminhamento `adb forward --remove tcp:8080` fecha a porta neste computador.

## Contatos e última validação

- Validado em 13/11/2026: teste de conexão do painel aceitou usuário e senha, URL `http://172.21.200.50:8080`.
- Em 18/11/2026: queda típica era `adb forward` ausente com aparelho ainda no cabo; recriar o forward restabeleceu `/health` 200.
- Em 23/11/2026: formalizado o watchdog Windows (`scripts/*sms-gateway*watchdog*.ps1`) como parte do funcionamento contínuo do servidor SMS nesta topologia USB.

Não há plantão nomeado neste runbook. A operação do painel é do perfil `OPERADOR` ou `ADMIN_MASTER`.
