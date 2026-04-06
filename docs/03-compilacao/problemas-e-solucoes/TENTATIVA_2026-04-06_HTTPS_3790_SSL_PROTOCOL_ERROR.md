# Tentativa técnica — HTTPS em 172.21.31.167:3790 retornou SSL protocol error

## Resumo executivo
Ao testar `https://172.21.31.167:3790/health`, o navegador retornava `ERR_SSL_PROTOCOL_ERROR`. Isso indicava que a porta 3790 estava respondendo como HTTP puro, sem terminação TLS.

## Sintoma observado
- `https://172.21.31.167:3790/health` falhava com `ERR_SSL_PROTOCOL_ERROR`
- O endpoint não aceitava handshake TLS nessa porta

## Causa raiz
A porta 3790 estava publicada diretamente pelo backend como HTTP. Para esse cenário, o cliente tentava iniciar TLS em um serviço que falava apenas HTTP.

## Correção aplicada
- Removida a publicação direta do backend na porta 3790 do host
- Criado listener TLS no proxy Nginx para a porta 3790
- Mantido o backend como serviço interno do compose
- Ligados os certificados do projeto Simp_Bot_Pan ao proxy

## Efeito esperado
- `https://172.21.31.167:3790/health` passa a terminar TLS no proxy
- O proxy encaminha a requisição para o backend interno
- O erro de protocolo deixa de ocorrer

## Observação
Se o navegador apontar erro de certificado após o handshake, isso já será outro problema: validação de nome/SAN ou confiança da cadeia. O erro de protocolo em si era causado pela ausência de TLS na porta 3790.

## Próximo passo
- Reiniciar o stack do Bot_Pan no servidor com a nova configuração
- Validar `https://172.21.31.167:3790/health`
- Depois validar `https://panico.franca.sp.gov.br`
