# Pedido à Infra — renovação do certificado TLS e manutenção da cadeia

> Para: Infraestrutura (VM067) · De: Bot_Pan · Data: 20/10/2026
> Servidor: `172.21.31.167` (VM067) · Entrada pública: `170.231.100.167:443`
> Arquivo: `/etc/nginx/ssl/pmf/fullchain.pem`

## Pedido

1. Reemitir o certificado de `*.franca.sp.gov.br` antes de **31/10/2026**.
2. Em toda instalação, inclusive nesta, manter a cadeia de três certificados que o Android 10 consegue validar.
3. Adotar esse procedimento como rotina de cada renovação futura, não como ajuste único.

A data de validade já assinada no certificado atual não pode ser estendida. Alterar o campo invalida a assinatura. O caminho é emitir outro certificado na SSL2BUY (Sectigo) e substituir somente o primeiro bloco do `fullchain.pem`.

## Por que a cadeia importa

Em 20/10/2026 o aplicativo no Motorola com Android 10 falhava no login com a mensagem “Sem conexão. Tente novamente.”. A conta estava ativa. O Chrome do mesmo aparelho abria o portal.

O certificado encadeia até a raiz **Sectigo Public Server Authentication Root R46**, que o Android 10 não possui. O APK usa o cofre de certificados do sistema. Sem o cruzamento para a **USERTrust RSA Certification Authority**, o aperto de mão TLS morre antes do login.

No mesmo dia a cadeia foi corrigida em `/etc/nginx/ssl/pmf/fullchain.pem`. O IP público `170.231.100.167` passou a enviar três certificados. Essa correção se perde se a renovação gravar de novo só o certificado do site e o intermediário SSL2BUY.

## Prazos

| Situação | Limite |
| --- | --- |
| Certificado em uso (`*.franca.sp.gov.br`) | válido até **31/10/2026**, 23:59:59 GMT |
| Reemissão pedida agora | no máximo **200 dias** a partir da data de emissão (regra do CA/Browser Forum desde 15/03/2026) |
| Próximo teto | **100 dias** para certificados emitidos a partir de **15/03/2027** |
| Teto seguinte | **47 dias** para certificados emitidos a partir de **15/03/2029** |

Uma emissão nesta semana permanece válida até cerca de maio de 2027. Não há como pedir validade de um ano.

## Como instalar o certificado novo

O nginx dos nomes `panico.franca.sp.gov.br` e `api-panico.franca.sp.gov.br` aponta para o mesmo arquivo. A chave privada não entra neste pedido e não deve ser enviada por e-mail.

Ordem obrigatória dentro de `/etc/nginx/ssl/pmf/fullchain.pem`:

1. Certificado novo de `*.franca.sp.gov.br` (emissor SSL2BUY).
2. Intermediário `SSL2BUY EMEA RSA Domain Validation Secure Server CA` (emissor Sectigo R46).
3. Cruzamento `Sectigo Public Server Authentication Root R46` emitido pela `USERTrust RSA Certification Authority`.

Ficam de fora a raiz USERTrust e a raiz R46 autoassinada.

O arquivo do cruzamento publicado pela Sectigo vem em binário (DER). É preciso converter para PEM antes de anexar. Colar o DER no `fullchain.pem` não cria o terceiro certificado.

```bash
sudo cp -a /etc/nginx/ssl/pmf/fullchain.pem /etc/nginx/ssl/pmf/fullchain.pem.bak-$(date +%F)

curl -fsS -o /tmp/r46_usertrust.crt \
  http://crt.sectigo.com/SectigoPublicServerAuthenticationRootR46_USERTrust.crt
openssl x509 -inform DER -in /tmp/r46_usertrust.crt -out /tmp/r46_usertrust.pem

# novo.crt e intermediário.crt são os PEM entregues pela SSL2BUY na reemissão
cat novo.crt intermediario.crt /tmp/r46_usertrust.pem | sudo tee /etc/nginx/ssl/pmf/fullchain.pem >/dev/null

sudo grep -c "BEGIN CERTIFICATE" /etc/nginx/ssl/pmf/fullchain.pem
sudo nginx -t && sudo nginx -s reload
```

A contagem precisa imprimir **3** antes do reload.

## Aceite

- `https://api-panico.franca.sp.gov.br/health` responde 200.
- O handshake em `127.0.0.1:443` e em `170.231.100.167:443`, com `-servername api-panico.franca.sp.gov.br`, envia três certificados.
- O terceiro emissor é `USERTrust RSA Certification Authority`.
- O mesmo arquivo atende o portal `panico.franca.sp.gov.br`.
- Login do APK no Android 10 volta a completar o aperto de mão.

```bash
echo | openssl s_client -connect 127.0.0.1:443 \
  -servername api-panico.franca.sp.gov.br -showcerts 2>/dev/null \
  | awk '/-----BEGIN CERTIFICATE-----/{n++; buf=""} {buf=buf $0 ORS} /-----END CERTIFICATE-----/{print "--- " n " ---"; print buf | "openssl x509 -noout -subject -issuer"; close("openssl x509 -noout -subject -issuer")}'
```

## Mensagem para e-mail

> Assunto: Renovação do certificado *.franca.sp.gov.br até 31/10/2026, com cadeia para Android 10
>
> Prezados,
>
> O certificado de *.franca.sp.gov.br usado por panico.franca.sp.gov.br e api-panico.franca.sp.gov.br vence em 31/10/2026. A data já assinada não pode ser estendida. Pedimos a reemissão na SSL2BUY antes desse dia.
>
> Desde 15/03/2026 o prazo máximo de um certificado TLS público novo é de 200 dias. A emissão desta semana vale até cerca de maio de 2027. Em 15/03/2027 o teto passa a 100 dias, e em 15/03/2029 a 47 dias. Cada renovação futura precisa ser tratada dentro do teto vigente.
>
> Na instalação, o arquivo /etc/nginx/ssl/pmf/fullchain.pem do VM067 (172.21.31.167) deve continuar com três certificados, nesta ordem: o certificado novo do site, o intermediário SSL2BUY e o cruzamento da Sectigo R46 emitido pela USERTrust RSA Certification Authority. O arquivo desse cruzamento vem em binário e precisa ser convertido para PEM. Sem esse terceiro bloco, o aplicativo no Android 10 não completa o acesso, como ocorreu em 20/10/2026 no Motorola que não recebe mais atualização de sistema. A correção feita hoje se perde se a renovação gravar só os dois primeiros certificados.
>
> Pedimos que esta montagem da cadeia seja a rotina de cada troca de certificado, e que o aceite seja o handshake público com três certificados e o /health em 200.
>
> O procedimento completo está em docs/05_progresso/infra/PEDIDO_RENOVACAO_CERTIFICADO_TLS_2026-10-20.md.
>
> Atenciosamente,
> Bot_Pan
