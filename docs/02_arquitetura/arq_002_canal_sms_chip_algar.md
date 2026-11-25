---
id: ARQ-002
tipo: arquitetura
titulo: Canal de SMS pelo chip Algar
status: rascunho
versao: 0.3.0
data: 2026-11-25
autor: Ricardo
classificacao: interno
---
# Canal de SMS pelo chip Algar

Instalação paliativa do aplicativo no celular, uso no painel e o caminho de rede desta estação estão no runbook [OPS-001](../04_operacao/ops_001_sms_chip_algar.md). A arquitetura-alvo estável (gateway SMS 4G IP) está na [§12](#12-arquitetura-alvo-profissional-gateway-sms-4g-ip).

## 1. Introdução e metas

**Estado atual (paliativo):** o SMS de produto sai pelo chip Algar Telecom instalado num **celular de consumo** que executa o servidor local SMS Gateway. Desde 25/11/2026 o celular fica no Wi-Fi ADM da intranet e é chamado direto pelo backend, sem cabo USB, estação hospedeira, `adb forward` ou hotspot. A Twilio permanece alternativa em nuvem. O destinatário vê o número do chip, não um remetente da Twilio.

Esse uso do celular como base de sustentação do servidor SMS é **apenas paliativo**: serve para homologar o canal e operar volume baixo enquanto não há appliance dedicado. Não é o desenho profissional nem o padrão de alta disponibilidade deste projeto (saúde + botão do pânico).

**Meta de produto:** alta disponibilidade, entrega e recebimento confiáveis (dupla via), zero travamento por dependência de PC/USB, com melhor custo-benefício para **menos de 50 SMS/dia** — prioridade em resiliência, não em disparo em massa.

O teste de conexão do painel, em 13/11/2026, aceitou o usuário e a senha do servidor local no celular. O envio de um SMS real para um aparelho de destino fica como verificação seguinte do runbook paliativo.

Pedido direto, fora do checklist da auditoria corretiva. Não há pacote `F#.S#.P#` novo nesta entrega paliativa. A migração para gateway 4G IP deve entrar como item de plano/pendência quando o PO autorizar aquisição.

## 2. Restrições

- A URL do celular aceita só `http` ou `https`, no máximo 300 caracteres, sem usuário nem senha no endereço. Ficam bloqueados `metadata.google.internal` e a faixa `169.254.`.
- A senha do celular não volta no JSON do painel. Campo vazio no salvamento mantém a senha já gravada. A auditoria registra `[definida]`, não o valor.
- O painel prevalece sobre `SMS_DEVICE_BASE_URL`, `SMS_DEVICE_USERNAME` e `SMS_DEVICE_PASSWORD` quando a URL do painel está preenchida.
- O `.env` da estação de desenvolvimento e `~/.secrets` não são lidos pelo servidor `172.21.31.167`.
- `GET /health` do aplicativo não exige senha e pode responder 500 quando o aparelho não tem internet validada. O SMS do chip não depende dessa internet.
- Não há chamada de API de mapa neste canal.

## 3. Contexto e escopo

Entram o roteamento de SMS, a configuração gravada em `AppSetting`, o cartão **Canal de SMS** do painel, o cliente HTTP do servidor local no celular (paliativo) e a **orientação de arquitetura-alvo** para gateway SMS GSM/4G dedicado baseado em rede IP (§12).

Ficam de fora, neste documento, a compra efetiva do hardware, a contratação comercial das linhas M2M e o runbook de rack do appliance (quando adquiridos, ganham OPS próprio). A Twilio em nuvem permanece contingência documentada.

## 4. Estratégia da solução

O backend escolhe um canal e envia. O celular com o aplicativo aceita `POST /message` com autenticação Basic e coloca o texto na fila de SMS do Android, no SIM indicado. Se essa tentativa falha e o painel autoriza, a mesma mensagem segue pela Twilio. A Twilio também cobre o período em que a URL do chip ainda está vazia e as credenciais dela estão no ambiente do servidor.

## 5. Visão de blocos

```mermaid
flowchart LR
  PAINEL["Painel Canal de SMS"] --> API["NestJS"]
  API --> CFG["AppSetting"]
  API --> CHIP["Celular SMS Gateway :8080"]
  API --> TW["Twilio Messages"]
  CHIP --> SIM["Chip Algar"]
```

| Peça | Papel |
|---|---|
| `apps/backend/src/notifications/sms-device-gateway.ts` | Valida a URL, monta o caminho e chama o celular. Envio: `POST /message`, prazo 12 s. Teste de conexão: `GET /devices`, prazo 5 s. Os dois redirecionamentos são recusados. |
| `sms-device-gateway.spec.ts` | URL, corpo do `POST` e o teste de conexão em `/devices`, inclusive resposta 401. |
| `sms-notification.service.ts` | Escolhe chip, Twilio ou nenhum envio. No fallback, devolve `deviceError`. |
| `sms-notification.service.spec.ts` | URL vazia cai na Twilio; chip desligado não cai; falha do chip só cai na Twilio se a opção estiver marcada. |
| `sms-channel.controller.ts` | `GET /admin/config/sms/status`, `POST .../probe`, `POST .../test`. Papéis `OPERADOR` e `ADMIN_MASTER`. |
| `dto/sms-channel.dto.ts` | Corpo do teste de conexão (`baseUrl`, `username`, `password`) e do SMS de teste (`to`). |
| `notifications.module.ts` | Registra o controller. |
| `admin/app-settings.types.ts` | Chaves, padrões e normalização. |
| `admin/config.service.ts` | Leitura do painel zera a senha e informa `smsDevicePasswordSet`. Gravação em branco preserva a senha. |
| `admin/config.controller.ts` | `GET` e `PUT /admin/config` devolvem a visão sem senha. |
| `admin/dto/update-config.dto.ts` | Validação das chaves novas. `smsDevicePasswordSet` entra e é descartado antes de gravar. |
| `admin/config-db.spec.ts` | Senha preservada e auditoria redatada. |
| `health/health.controller.ts` | Bloco `sms` no `GET /health`, sem o texto `phone`. |
| `panic-escalation.worker.ts` | Deixa de exigir a Twilio antes de tentar SMS. Registra canal e fallback. |
| `panic-events.service.ts` | O recibo do evento guarda `smsChannel` e `fallbackFrom`. |
| `apps/web/src/admin/config.tsx` | Cartão do canal, **Exibir senha**, teste de conexão e SMS de teste. |
| `docker-compose.yml` e `.env.example` | Variáveis opcionais do chip, comentadas no exemplo, sem senha. |

Corpo enviado ao celular:

```json
{
  "textMessage": { "text": "..." },
  "phoneNumbers": ["+55..."],
  "simNumber": 1
}
```

O aplicativo também aceita `POST /messages`. O backend usa o caminho no singular.

## 6. Visão de execução

Ordem da escolha, com o canal padrão no chip e o envio pelo celular ligado:

1. URL do painel válida: tenta o chip.
2. O chip responde 2xx: o envio encerra nele. O identificador devolvido, quando existe, segue como `providerMessageId`.
3. O chip falha e **Se o celular falhar, enviar pela Twilio** está marcado, com a Twilio pronta no servidor: envia pela Twilio e informa `fallbackFrom: device` e `deviceError`.
4. URL vazia e Twilio pronta: envia pela Twilio (`legacyTwilio`).
5. URL inválida, fallback marcado e Twilio pronta: envia pela Twilio.
6. Chip desligado no painel: não envia, mesmo com a Twilio ligada.
7. Canal padrão Twilio: ignora o celular e só usa a Twilio, se ela estiver pronta.

Credenciais do chip: valor não vazio no painel; se faltar, a variável de ambiente. A Twilio continua exigindo `SMS_ENABLED=true`, `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN` e `SMS_MESSAGING_SERVICE_SID`.

O teste de conexão manda a URL, o usuário e a senha do formulário. Senha vazia nesse teste usa a senha já gravada. O SMS de teste usa só o que já foi gravado, não o que ainda está só no formulário. O texto do teste identifica a VitaGuard e o chip Algar e pede para ignorar a mensagem.

`GET /health` do Bot_Pan passa a expor `sms.ready`, `sms.primary` (`device` ou `twilio`), `sms.deviceReady`, `sms.twilioReady`, `sms.twilioFallback` e `sms.legacyTwilio`. `deviceReady` significa URL válida e canal ligado. Não significa que a senha foi aceita.

## 7. Visão de implantação (paliativa atual)

O backend em Docker no VM067 (`172.21.31.167`) chama a URL gravada no painel. **Topologia ativa desde 25/11/2026:** o celular fica só no Wi-Fi **ADM** da intranet, em `172.21.220.67:8080`, e o VM067 o alcança direto. A estação de desenvolvimento (`172.21.200.54`) não alcança esse endereço, porque a intranet filtra o tráfego do segmento das estações para o Wi-Fi ADM. Por isso o diagnóstico do painel, que roda no VM067, é o teste válido. Detalhes e pontos de atenção (IP por DHCP, suspensão por bateria, restrição do 8080 ao VM067) estão em [OPS-001, Infraestrutura ativa](../04_operacao/ops_001_sms_chip_algar.md#infraestrutura-ativa-25112026).

Topologia anterior, mantida como contingência (OPS-001 §3): celular no cabo USB e no hotspot de uma estação Windows, com `adb forward`, `portproxy` no IP da estação e watchdog. Ela foi necessária porque o hotspot fica atrás do NAT do Windows e o 4G atrás do CGNAT da operadora.

Nenhuma das duas topologias transforma o celular em solução estável de missão crítica.

A implantação profissional (gateway 4G IP na mesma rede/nobreak do Linux) substitui esse caminho; ver §12.

A configuração fica na tabela de `AppSetting`, uma chave por linha. Não há migração de schema: os valores são JSON nas chaves já existentes do mecanismo de configuração.

| Chave | Padrão | Uso |
|---|---|---|
| `smsPrimaryChannel` | `device` | `device` ou `twilio` |
| `smsDeviceEnabled` | ligado | Desligado impede o chip |
| `smsDeviceBaseUrl` | vazio | Base, sem `/message` e sem usuário na URL |
| `smsDeviceUsername` | vazio | Usuário do aplicativo |
| `smsDevicePassword` | vazio | Senha do aplicativo; não retorna ao painel |
| `smsDeviceCarrier` | Algar Telecom | Rótulo |
| `smsDeviceSenderPhone` | vazio | Número para o operador reconhecer a linha |
| `smsDeviceSimNumber` | 1 | 1 ou 2 |
| `smsTwilioFallbackEnabled` | desligado | Twilio só depois da falha do chip |

## 8. Conceitos transversais

O cartão do painel fala em português do Brasil com acentuação. Mensagem de senha recusada, celular sem resposta, senha gravada com o campo esvaziado de propósito e botão **Exibir senha** estão nesse cartão. **Exibir senha** mostra só o que está sendo digitado.

Papéis `OPERADOR` e `ADMIN_MASTER` operam status, teste de conexão e SMS de teste.

## 9. Decisões

Não há ADR próprio. As decisões desta entrega:

- Chip (canal `device`) como padrão e Twilio como alternativa/contingência em nuvem.
- Teste de conexão em `GET /devices`, com senha, em vez de `GET /health`.
- Senha fora do Git e fora da resposta do painel.
- Desde 25/11/2026 a URL do painel é o IP do celular no Wi-Fi ADM (`http://172.21.220.67:8080`). Na contingência USB, volta a ser o IP da estação hospedeira, nunca o IP do hotspot.
- **Celular + USB + PC hospedeiro = paliativo explícito.** Destino estável: gateway SMS GSM/4G IP Dual SIM (§12), com Twilio (ou equivalente) como rota de contingência em nuvem.

## 10. Requisitos de qualidade

O operador precisa distinguir senha recusada, celular inalcançável e canal ausente. O envio de emergência não pode ficar bloqueado só porque a Twilio está desligada, desde que o chip esteja configurado. Falha de SMS não invalida a criação do evento de pânico.

## 11. Riscos e dívida técnica

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| Celular de consumo como host permanente do SMS | Alta | Alto | Tratar como paliativo; migrar para gateway 4G IP Dual SIM (§12) |
| DHCP do Wi-Fi ADM troca o IP do celular e o painel perde o canal | Média | Alto | MAC de hardware já fixo na ADM (`d8:68:a0:5e:1a:ae`, 25/11/2026); reserva DHCP MAC→`172.21.220.67` ainda pendente com a TI; conferir o IP após reboot |
| Doze/suspensão da Samsung derruba o Local Server sem cabo | Média | Alto | Bateria sem restrições, app em "nunca suspensos", celular no carregador; fallback Twilio ligado |
| Porta 8080 do celular aberta a toda a rede ADM | Média | Alto | Pedir à TI ACL só do VM067 para `172.21.220.67:8080` |
| O encaminhamento USB cai quando o celular reconecta (só contingência) | Alta | Alto | Watchdog Windows (`scripts/sms-gateway-adb-watchdog.ps1` + tarefa no logon); fallback manual no OPS-001 §3 |
| Senha do painel diferente da tela do aplicativo | Alta | Alto | **Exibir senha** antes de salvar; o teste de conexão devolve 401 |
| Hotspot sem rota até o servidor | Alta | Alto | URL no IP Ethernet atual da estação enquanto o cabo estiver neste computador |
| DHCP muda o IP da estação e a URL/`portproxy` ficam no endereço antigo | Alta | Alto | Conferir `ipconfig`; recriar portproxy; atualizar cartão Canal de SMS (incidente 23/11/2026: `.50` → `.54`) |
| Filtro de intranet entre `172.21.31.167` e o IP da estação na porta 8080 | Média | Alto | O teste de 13/11 chegou ao celular; um tempo esgotado novo aponta de novo para esse filtro |
| Chip pré-pago / saldo / cancelamento silencioso | Alta | Alto | No paliativo: monitorar saldo; no alvo: planos corporativos M2M pós-pagos (§12.3) |
| Chip sem permissão de SMS ou SIM trocado | Média | Alto | Aba MESSAGES do aplicativo; SIM 1 |
| `GET /health` do aplicativo em 500 sem internet | Média | Baixo | O teste do painel não usa mais esse caminho |
| Desativação 2G/3G pelas operadoras | Alta | Alto | Gateway e chips em **4G**; evitar modem USB legado |

## 12. Arquitetura-alvo profissional (gateway SMS 4G IP)

Para esta aplicação crítica — **menos de 50 SMS/dia**, emergências de saúde e botão do pânico — a prioridade absoluta **não** é velocidade de disparo em massa, e sim **alta disponibilidade**, **recebimento garantido (dupla via)** e **zero travamento** por PC/USB/hotspot.

**Melhor custo-benefício alinhado ao projeto:** gateway SMS GSM/4G dedicado baseado em rede IP (2 canais Dual SIM), alimentação redundante (nobreak), conectado ao servidor Linux via API HTTP (e SMPP se houver gerenciador de filas), complementarmente a uma rota de contingência em nuvem (Twilio ou equivalente já prevista no painel).

Descarte modem USB “pendurado” no servidor como solução definitiva: fragilidade de driver, energia e isolamento inadequados para missão crítica.

### 12.1 Hardware recomendado (foco em disponibilidade)

| Item | Orientação |
|---|---|
| Appliance | Gateway SMS GSM/4G IP de **2 ou 4 portas** (não celular de consumo) |
| Modelos de referência (cotação) | Dinstar (série UC2000-VE ou DWG2000E-4G), Yeastar (TG200) ou GoIP (versões 4G) — escolher por suporte local, garantia e API HTTP estável |
| Por que 4G | Operadoras brasileiras desativam 2G/3G; 4G reduz risco de chip “sem serviço” no médio prazo |
| Dual SIM | Duas operadoras distintas (ex.: Vivo + Claro ou TIM) para failover de rádio |
| Antenas | Magnéticas com cabo extensor 3–5 m, fora do rack / perto de janela, uma por rádio quando o modelo exigir |
| Energia | Gateway e switch de rede no **mesmo nobreak (UPS)** do servidor Linux `172.21.31.167` |

### 12.2 Software no servidor Linux

Com volume baixo, a comunicação deve ser simples, rápida e auditável — sem stack pesada de marketing SMS.

```mermaid
flowchart LR
  APP["Bot_Pan NestJS"] -->|"HTTP POST envio"| GW["Gateway SMS 4G IP Dual SIM"]
  GW -->|"Webhook SMS recebido"| APP
  APP -->|"contingencia"| CLOUD["Twilio / nuvem"]
  GW --> SIM1["SIM operadora A"]
  GW --> SIM2["SIM operadora B"]
  OPT["Jasmin SMS Gateway opcional"] -.->|"SMPP"| GW
  APP -.-> OPT
```

| Fluxo | Desenho |
|---|---|
| Envio (Linux → usuário) | A aplicação dispara `HTTP POST` (REST) ao **IP local** do gateway: destino, texto e canal/SIM (operadora) |
| Recebimento (usuário → Linux) | Gateway encaminha todo SMS recebido por **webhook (HTTP callback)** a um endpoint autenticado do Bot_Pan (confirmações, respostas, instalação) |
| Filas / retentativa (opcional) | [Jasmin SMS Gateway](https://docs.jasminsms.com/) (leve, Python/Twisted) entre a aplicação e o appliance via **SMPP**, se houver necessidade formal de fila e retry além do que o NestJS já faz |
| Contingência nuvem | Manter Twilio (ou equivalente) como rota quando o appliance ou as duas operadoras falharem — alinhado ao flag já existente de fallback no painel |

O contrato HTTP atual (`sms-device-gateway.ts` → `POST /message`, probe em `/devices`) é o molde do paliativo. Na migração, preferir **adaptar o adapter** para a API do appliance escolhido (mesmo cartão **Canal de SMS**), em vez de acoplar o domínio ao app Android.

### 12.3 Regras de ouro (saúde / pânico)

1. **Planos corporativos pós-pagos (M2M ou voz/dados empresarial)** — nunca pré-pago comum (expiração de crédito ou cancelamento silencioso). Débito automático; bloquear serviços de terceiros na linha.
2. **Health check ativo (auto-teste)** — cron no Linux: SMS diário (ex.: 08:00) do Chip 1 → Chip 2 e vice-versa; se o webhook não confirmar em **60 s**, alerta crítico para TI.
3. **Failover automático entre operadoras** — erro de rede/rádio no Chip 1 → retentativa imediata no Chip 2 no código Linux; só então contingência nuvem, se autorizada.
4. **Rede IP estável** — gateway na mesma LAN/VLAN do servidor; sem USB, sem PC intermediário, sem hotspot de estação de trabalho.
5. **Observabilidade** — correlacionar `providerMessageId`, SIM usado, falha de rádio e fallback no mesmo rastro do evento de pânico (já iniciado com `smsChannel` / `fallbackFrom`).

### 12.4 Critérios de escolha e instalação (custo-benefício)

Ordem sugerida de decisão do PO/infra:

1. Confirmar volume (menos de 50 SMS/dia) e necessidade de **MO (mobile originated)** via webhook.
2. Cotar appliance **2 canais 4G** com API HTTP documentada e suporte no Brasil; 4 portas só se houver previsão de mais linhas.
3. Contratar **duas** linhas M2M pós-pagas em operadoras distintas + nobreak compartilhado com o servidor.
4. Instalar antenas, IP fixo interno, firewall só do servidor Bot_Pan → gateway e gateway → webhook Bot_Pan.
5. Implementar adapter + health check cruzado + failover SIM; validar no painel (probe/teste) e em UAT de emergência.
6. Desativar o paliativo (celular/USB/watchdog) e atualizar OPS-001 / este ARQ com o runbook do appliance.

Até o item 6, o OPS-001 permanece o procedimento oficial do **paliativo**.

## 13. Glossário

| Termo | Sentido aqui |
|---|---|
| SMS Gateway (paliativo) | Aplicativo Android `me.capcom.smsgateway`, servidor local na porta 8080 no celular |
| Gateway SMS 4G IP | Appliance dedicado GSM/4G com Ethernet/IP, Dual SIM, API HTTP/SMPP — arquitetura-alvo |
| Chip | Canal `device` / SIM (Algar no paliativo; M2M Dual SIM no alvo) |
| Fallback | Twilio (nuvem) depois da falha do canal local, se o painel autorizar; no alvo, também failover entre SIMs antes da nuvem |
| Legado Twilio | URL do chip vazia e Twilio já ligada no servidor |
| Dupla via | Envio (MT) e recebimento (MO) de SMS com confirmação auditável |
