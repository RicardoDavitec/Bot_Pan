---
id: OPS-001
tipo: operacao
titulo: Instalar e usar o SMS Gateway no chip Algar
status: rascunho
versao: 0.3.0
data: 2026-11-25
autor: Ricardo
classificacao: restrito
---
# Instalar e usar o SMS Gateway no chip Algar

Os elementos de código e a regra de escolha do canal estão em [ARQ-002](../02_arquitetura/arq_002_canal_sms_chip_algar.md).

> **Paliativo:** este runbook descreve o celular de consumo como servidor de SMS. Desde 25/11/2026 ele fica só no Wi-Fi da intranet, sem cabo e sem PC hospedeiro. Continua não sendo a arquitetura estável de missão crítica. O destino profissional (gateway SMS 4G IP Dual SIM, nobreak, webhook, failover e contingência nuvem) está em [ARQ-002 §12](../02_arquitetura/arq_002_canal_sms_chip_algar.md#12-arquitetura-alvo-profissional-gateway-sms-4g-ip).

## Quando usar

Use este runbook **enquanto o paliativo estiver ativo**: instalar o servidor de SMS no celular com chip Algar, ligá-lo ao painel e conferir usuário e senha. Também vale quando o teste de conexão deixa de alcançar o celular (troca de IP no Wi-Fi, reboot do celular, app parado). A topologia USB anterior (§3) fica como contingência.

## Infraestrutura ativa (25/11/2026)

O celular está desconectado de qualquer computador. Ele fica no Wi-Fi **ADM** da intranet e o backend no VM067 chama o aplicativo direto, sem `adb`, `portproxy` nem hotspot.

```mermaid
flowchart LR
  PAINEL["Painel (navegador)"] --> API["VM067 172.21.31.167<br/>backend :3690"]
  API -->|"HTTP Basic :8080"| CEL["Galaxy A04s no Wi-Fi ADM<br/>172.21.220.67:8080<br/>SMS Gateway Local Server"]
  CEL --> SIM["SIM 1 Algar Telecom"]
  API -.->|"fallback se o celular falhar"| TW["Twilio"]
```

| Peça | Estado em 25/11/2026 |
|---|---|
| Backend | VM067, `172.21.31.167` (`vm067.franca.intranet`), porta 3690 |
| Celular | Galaxy A04s (SM-A047M), SMS Gateway v1.78.3, Local Server porta 8080, Cloud server desligado |
| Rede do celular | Wi-Fi **ADM**, IP `172.21.220.67` |
| MAC Wi-Fi (hardware) | `d8:68:a0:5e:1a:ae` — privacidade da rede ADM em **Usar MAC do dispositivo** (fixado 25/11/2026); referência também em `.env` / `.env.example` (`SMS_DEVICE_WIFI_MAC`) |
| URL no painel | `http://172.21.220.67:8080`, usuário `sms`, SIM 1 |
| Alcance | O VM067 chega ao celular; `/health` e `/devices` respondem (relato do operador, 25/11). A estação cabeada `172.21.200.54` **não** chega: TCP 8080 e ping com tempo esgotado pela rota `172.21.200.1`. A intranet filtra o tráfego entre o segmento das estações e o Wi-Fi ADM, então teste sempre pelo painel (o diagnóstico roda no VM067) ou por `curl` no VM067 |
| `GET /health` do Bot_Pan | `sms.primary=device`, `deviceReady=true`, `twilioReady=true`, `twilioFallback=true` |
| Fallback Twilio | **Ligado**: se o celular falhar, a mensagem segue pela Twilio |

Pontos de atenção desta topologia:

- **IP do celular**: se o DHCP do Wi-Fi ADM trocar o endereço, o painel perde o celular. Pedir reserva de DHCP à TI amarrando o MAC `d8:68:a0:5e:1a:ae` → `172.21.220.67`. No celular, manter **"Usar MAC do dispositivo"** na rede ADM (já aplicado em 25/11/2026). Até a reserva ser confirmada, conferir o IP no app após cada reboot.
- **Bateria e suspensão**: sem cabo, o Doze e a suspensão da Samsung são a causa provável de tempo esgotado. App em **Sem restrições** e em **Apps nunca suspensos**, celular no carregador, **Proteger bateria** ligado.
- **Envio em rajada**: o Android pede confirmação acima de ~30 SMS em 30 minutos. Na primeira vez em que o diálogo aparecer, escolher **Sempre permitir**.
- **Segurança**: qualquer máquina que alcance `172.21.220.67:8080` e conheça a senha envia SMS pelo chip. Pedir à TI que o 8080 do celular aceite só o VM067.

## Pré-requisitos

- Celular Android 5.0 ou mais novo, com chip Algar Telecom ativo e com saldo ou plano de SMS. O aparelho desta estação é um Galaxy A04s (SM-A047M).
- Aplicativo **SMS Gateway** v1.78.3, pacote `me.capcom.smsgateway`, arquivo `app-release.apk`. Não usar `app-insecure.apk` nem o pacote `.aab`. O arquivo fica em `apps/android-sms-gateway/` nesta estação e não entra no Git. Origem: [release v1.78.3](https://github.com/capcom6/android-sms-gateway/releases/tag/v1.78.3).
- `adb` do Android SDK no Windows. Nesta estação o executável é `/mnt/c/android-sdk/platform-tools/adb.exe`. O WSL não tem `adb` no `PATH`.
- Painel em **Configurações do Sistema**, cartão **Canal de SMS**, com papel `OPERADOR` ou `ADMIN_MASTER`.
- Topologia ativa: celular no Wi-Fi **ADM** da intranet, alcançável pelo VM067 (`172.21.31.167`) na porta 8080. O `adb` só é necessário para instalar o APK ou na contingência USB (§3).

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

Com o celular no Wi-Fi ADM, a URL do painel é o endereço que o app mostra em Local Server:

```text
http://172.21.220.67:8080
```

Sem `/message` e sem usuário na URL. Antes de gravar, confirme no VM067:

```bash
curl -s -m 5 -o /dev/null -w "health=%{http_code}\n" http://172.21.220.67:8080/health
```

Resposta 200 ou 500 indica rede ok. Tempo esgotado aponta para IP trocado, app parado ou suspenso, ou filtro da rede entre o VM067 e o Wi-Fi ADM. O endereço do hotspot de um PC (`192.168.137.x`) nunca responde ao servidor.

### 3. Contingência: caminho USB por um PC hospedeiro (desativado em 25/11/2026)

Use só se o Wi-Fi ADM ficar indisponível para o celular. Nesse caso a URL do painel volta a ser o IP da estação hospedeira (`http://<IP-da-estação>:8080`).

**Estado na estação `172.21.200.54` em 25/11/2026:** a ponte não está em uso, mas os resíduos continuam configurados: portproxy `172.21.200.54:8080 → 127.0.0.1:8080`, tarefa `BotPan-SMS-Gateway-AdbWatchdog` (Ready) e regra de firewall **BotPan SMS Gateway**. Também existem portproxies antigos do hotspot (`192.168.137.1:3690` e `:8081`). Para remover os resíduos (PowerShell como Administrador):

```powershell
Unregister-ScheduledTask -TaskName 'BotPan-SMS-Gateway-AdbWatchdog' -Confirm:$false
netsh interface portproxy delete v4tov4 listenaddress=172.21.200.54 listenport=8080
Remove-NetFirewallRule -DisplayName 'BotPan SMS Gateway'
```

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
| URL do servidor no celular | `http://172.21.220.67:8080` (IP do celular no Wi-Fi ADM) |
| Usuário | `sms` |
| Senha | a da tela Local Server, conferida com **Exibir senha** |
| Operadora do chip | Algar Telecom |
| Número do chip | o da linha, só para o operador reconhecer |
| Chip no aparelho | SIM 1 (chip principal) |
| Se o celular falhar, enviar pela Twilio | marcado (observado em 25/11/2026: `twilioFallback=true` no `/health`) |

Salve. O aviso confirma que a senha digitada foi gravada. No Ctrl+F5 o campo volta vazio: o sistema não devolve a senha. O texto cinza **Senha já gravada — preencha só para trocar** indica que existe senha no servidor. **Nenhuma senha está gravada** indica o contrário.

Senha em branco num salvamento seguinte não apaga a anterior. Para trocar, digite a nova, exiba e salve.

### 5. Testar

**Testar conexão com o celular** roda um **diagnóstico em etapas no servidor** Bot_Pan (não no navegador): (1) valida a URL, (2) `GET /health`, (3) `GET /devices` com usuário e senha. O painel mostra o resumo e a lista OK/Aviso/Falha de cada etapa. Senha vazia no formulário usa a já gravada.

| Resposta / etapa | Significado |
|---|---|
| Conexão aceita (url+health+auth OK) | Rede alcançável e credenciais válidas |
| Falha em `auth` (401/403) | Usuário ou senha. A primeira letra da senha desta instalação é **I maiúsculo**, não L minúsculo |
| Falha em `health` por tempo esgotado | IP do celular trocado no Wi-Fi ADM, app suspenso pela bateria, Local Server parado ou filtro entre o VM067 e o Wi-Fi ADM. Na contingência USB: IP antigo no `portproxy` ou `adb forward` ausente. As mensagens do diagnóstico ainda citam só o caminho USB |
| Falha em `health` inalcançável | Porta, aplicativo parado ou rede entre `172.21.31.167` e o celular |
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
- Em 25/11/2026: celular fora do cabo, só no Wi-Fi ADM (`172.21.220.67:8080`). `GET /health` do VM067 com `primary=device`, `deviceReady=true` e fallback Twilio ligado. O operador confirmou `/health` e `/devices` no navegador. A estação `172.21.200.54` não alcança o celular (TCP 8080 com tempo esgotado). MAC de hardware fixo na ADM: `d8:68:a0:5e:1a:ae`. Falta a reserva de DHCP na TI (MAC → IP) e ACL 8080 só do VM067.

Não há plantão nomeado neste runbook. A operação do painel é do perfil `OPERADOR` ou `ADMIN_MASTER`.
