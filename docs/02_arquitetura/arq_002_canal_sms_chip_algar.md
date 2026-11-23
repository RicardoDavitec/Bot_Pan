---
id: ARQ-002
tipo: arquitetura
titulo: Canal de SMS pelo chip Algar
status: rascunho
versao: 0.1.1
data: 2026-11-23
autor: Ricardo
classificacao: interno
---
# Canal de SMS pelo chip Algar

Instalação do aplicativo, uso no painel e o caminho de rede desta estação estão no runbook [OPS-001](../04_operacao/ops_001_sms_chip_algar.md).

## 1. Introdução e metas

O SMS de produto sai pelo chip Algar Telecom instalado num celular que executa o servidor local SMS Gateway. A Twilio permanece alternativa. O destinatário vê o número do chip, não um remetente da Twilio.

O teste de conexão do painel, em 13/11/2026, aceitou o usuário e a senha desse servidor local. O envio de um SMS real para um aparelho de destino fica como verificação seguinte do runbook.

Pedido direto, fora do checklist da auditoria corretiva. Não há pacote `F#.S#.P#` novo. O próximo item da linha vigente continua **F2.S3.P8**.

## 2. Restrições

- A URL do celular aceita só `http` ou `https`, no máximo 300 caracteres, sem usuário nem senha no endereço. Ficam bloqueados `metadata.google.internal` e a faixa `169.254.`.
- A senha do celular não volta no JSON do painel. Campo vazio no salvamento mantém a senha já gravada. A auditoria registra `[definida]`, não o valor.
- O painel prevalece sobre `SMS_DEVICE_BASE_URL`, `SMS_DEVICE_USERNAME` e `SMS_DEVICE_PASSWORD` quando a URL do painel está preenchida.
- O `.env` da estação de desenvolvimento e `~/.secrets` não são lidos pelo servidor `172.21.31.167`.
- `GET /health` do aplicativo não exige senha e pode responder 500 quando o aparelho não tem internet validada. O SMS do chip não depende dessa internet.
- Não há chamada de API de mapa neste canal.

## 3. Contexto e escopo

Entram o roteamento de SMS, a configuração gravada em `AppSetting`, o cartão **Canal de SMS** do painel e o cliente HTTP do servidor local no celular.

Ficam de fora a compra de saldo do chip, a contratação da Twilio e a escolha de uma rede permanente em que o servidor alcance o celular sem o computador hospedeiro.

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

## 7. Visão de implantação

O backend em Docker no servidor `172.21.31.167` chama a URL gravada no painel. Nesta estação o celular está no cabo USB e no hotspot do computador, então o servidor não alcança o IP do Wi-Fi do aparelho. O caminho em uso é o redirecionamento descrito no [OPS-001](../04_operacao/ops_001_sms_chip_algar.md): porta 8080 de `172.21.200.50` até o aplicativo. A reconexão automática do `adb forward` após queda ou reboot do caminho USB faz parte desse funcionamento contínuo (watchdog Windows no OPS-001 §3.2).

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

- Chip como padrão e Twilio como alternativa.
- Teste de conexão em `GET /devices`, com senha, em vez de `GET /health`.
- Senha fora do Git e fora da resposta do painel.
- Enquanto o celular estiver neste computador, a URL do painel é o IP de escritório do computador, não o IP do hotspot.

## 10. Requisitos de qualidade

O operador precisa distinguir senha recusada, celular inalcançável e canal ausente. O envio de emergência não pode ficar bloqueado só porque a Twilio está desligada, desde que o chip esteja configurado. Falha de SMS não invalida a criação do evento de pânico.

## 11. Riscos e dívida técnica

| Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|
| O encaminhamento USB cai quando o celular reconecta | Alta | Alto | Watchdog Windows (`scripts/sms-gateway-adb-watchdog.ps1` + tarefa no logon); fallback manual no OPS-001 §3 |
| Senha do painel diferente da tela do aplicativo | Alta | Alto | **Exibir senha** antes de salvar; o teste de conexão devolve 401 |
| Hotspot sem rota até o servidor | Alta | Alto | URL `172.21.200.50:8080` enquanto o cabo estiver neste computador |
| Filtro de intranet entre `172.21.31.167` e `172.21.200.50` na porta 8080 | Média | Alto | O teste de 13/11 chegou ao celular; um tempo esgotado novo aponta de novo para esse filtro |
| Chip sem saldo, permissão de SMS ou SIM trocado | Média | Alto | Aba MESSAGES do aplicativo; SIM 1 |
| `GET /health` do aplicativo em 500 sem internet | Média | Baixo | O teste do painel não usa mais esse caminho |

## 12. Glossário

| Termo | Sentido aqui |
|---|---|
| SMS Gateway | Aplicativo Android `me.capcom.smsgateway`, servidor local na porta 8080 |
| Chip | Canal `device`, SIM Algar |
| Fallback | Twilio usada só depois da falha do chip, se o painel autorizar |
| Legado Twilio | URL do chip vazia e Twilio já ligada no servidor |
