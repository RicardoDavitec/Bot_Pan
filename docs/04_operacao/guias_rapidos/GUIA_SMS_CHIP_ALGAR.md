# Guia — SMS pelo chip Algar

## Sumario executivo

O canal padrao de SMS e um celular com chip **Algar Telecom** rodando um servidor local. O painel (Configuracoes do Sistema → Canal de SMS) guarda a URL, o usuario, a senha e o SIM. A Twilio permanece alternativa: marcada no painel, escolhida como canal padrao, ou usada so enquanto a URL do celular ainda estiver vazia.

O destinatario ve o numero do chip Algar, nao um remetente da Twilio.

## O que instalar no celular

1. Chip Algar ativo, com saldo ou plano de SMS.
2. Aplicativo **SMS Gateway** (servidor local), compativel com `POST /message` e `GET /health`. Referencia: [android-sms-gateway](https://github.com/capcom6/android-sms-gateway).
3. No aplicativo: modo servidor local, porta (padrao 8080), usuario e senha, permissao de SMS, bateria sem restricao para o app.
4. Se o aparelho tiver dois chips, o Algar precisa estar no SIM escolhido no painel (1 ou 2).

O celular fica ligado, na rede que o servidor do Bot_Pan alcanca (Wi-Fi da mesma rede ou rota ate o IP do aparelho). USB serve para instalar o aplicativo e conferir o aparelho (`adb devices`). O envio de producao nao depende do cabo: o backend chama o IP do celular.

## Painel

Em **Configuracoes do Sistema**, cartao **Canal de SMS**:

| Campo | Uso |
| --- | --- |
| Canal padrao | `Chip Algar no celular` |
| Enviar pelo celular | marcado |
| URL | `http://IP-DO-CELULAR:8080` (sem `/message` e sem usuario na URL) |
| Usuario e senha | os do aplicativo. Senha em branco no salvamento seguinte nao apaga a anterior |
| Operadora | Algar Telecom (rotulo) |
| Numero do chip | so para o operador reconhecer a linha |
| SIM | 1 se o Algar for o chip principal |
| Se o celular falhar, enviar pela Twilio | desmarcado ate querer a alternativa |

Salvar, depois **Testar conexao com o celular**. O teste de envio usa o que ja foi gravado.

## Twilio como alternativa

Continua no `.env` do servidor (`SMS_ENABLED`, `SMS_ACCOUNT_SID`, `SMS_AUTH_TOKEN`, `SMS_MESSAGING_SERVICE_SID`). O painel nao pede esses segredos.

- URL do celular vazia e Twilio ligada: os SMS seguem pela Twilio (comportamento anterior).
- URL preenchida e a opcao de falha desmarcada: so o chip. Se o celular cair, o SMS falha.
- Opcao de falha marcada: o chip e tentado primeiro; a Twilio so entra se essa tentativa falhar.
- Canal padrao Twilio: o celular nao e usado.

## Variaveis opcionais

O painel prevalece quando a URL esta preenchida. Estas variaveis so cobrem o periodo anterior:

| Variavel | Uso |
| --- | --- |
| `SMS_DEVICE_BASE_URL` | URL base do celular |
| `SMS_DEVICE_USERNAME` | usuario |
| `SMS_DEVICE_PASSWORD` | senha |

Estao no `docker-compose.yml` do servico `backend`.

## Conferencia

```bash
# no servidor, depois do pull e do up
curl -fsS http://localhost:3690/health
# sms.deviceReady true quando a URL do chip e valida
# sms.ready true quando ha canal para enviar
# sms.legacyTwilio true enquanto a URL ainda esta vazia e a Twilio segue no lugar
```

No painel, o botao de conexao chama `GET {url}/devices` com o usuario e a senha. `GET /health` responde sem senha e nao prova o envio. 401 = usuario ou senha recusados. O usuario e a senha ficam no aplicativo, em Ajustes, Local Server.

## Falhas comuns

| Sintoma | Causa provavel |
| --- | --- |
| `sms_device_unreachable` | celular dormindo, IP trocou, porta fechada ou rede diferente da do servidor |
| `sms_device_http_401` | usuario ou senha diferentes dos do aplicativo |
| `sms_device_url_invalid` | URL sem http(s), com usuario embutido, ou endereco de metadata |
| `sms_gateway_not_configured` | chip desligado no painel e Twilio tambem indisponivel |
| Mensagem nao chega e o teste de conexao passa | aplicativo sem permissao de SMS, chip sem saldo, ou SIM errado |
