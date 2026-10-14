# Tentativa técnica — domínio panico estava caindo no server block legado

## Resumo executivo
O comando `sudo nginx -T` mostrou dois `server_name` contendo `panico.franca.sp.gov.br`. O bloco legado também atende o domínio e encaminha para a stack antiga em `3690/3691`, o que impede o Bot_Pan de ser o destino real do host.

## Sintoma observado
- O domínio responde com HTML de outra aplicação
- O nginx do host contém dois blocos para o mesmo domínio
- O primeiro bloco parece estar tomando a rota efetiva do host

## Causa provável
- Configuração duplicada do `server_name panico.franca.sp.gov.br`
- O bloco antigo ainda está ativo e vence na seleção do nginx

## Correção necessária
- Remover o domínio `panico.franca.sp.gov.br` do bloco legado
- Deixar o domínio apenas no server block do Bot_Pan
- Manter o bloco legado, se necessário, apenas para o IP interno ou outro host reservado

## Próximo passo
- Editar o arquivo ativo do nginx do host
- Garantir que apenas um bloco responda por `panico.franca.sp.gov.br`
- Recarregar o nginx e repetir o teste de `/health`
