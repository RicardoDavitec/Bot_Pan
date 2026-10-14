# Tentativa técnica — nginx do host no domínio panico retornou página Next.js

## Resumo executivo
Ao testar `curl -k -H 'Host: panico.franca.sp.gov.br' https://127.0.0.1/health`, o servidor respondeu com HTML de uma aplicação Next.js, não com o endpoint de health do Bot_Pan.

## Sintoma observado
- O request chegou ao nginx do host
- A resposta veio de uma aplicação Next.js
- O caminho `/health` não está apontando para o backend do Bot_Pan

## Causa provável
- O `server_name panico.franca.sp.gov.br` no nginx do host ainda está ligado ao site padrão/legado
- Ou o bloco de servidor do Bot_Pan não foi colocado como prioridade para esse host
- O domínio está resolvendo para a aplicação errada dentro do nginx do host

## Correção necessária
- Localizar o arquivo de site ativo do nginx do host
- Ajustar o `server_name panico.franca.sp.gov.br` para apontar ao Bot_Pan
- Garantir que `/health` encaminhe para `127.0.0.1:3790`
- Garantir que `/` encaminhe para `127.0.0.1:3791`

## Próximo passo
- Rodar `sudo nginx -T | grep -n 'panico.franca.sp.gov.br\|health\|proxy_pass'`
- Editar o site ativo do host
- Recarregar nginx e repetir o teste
