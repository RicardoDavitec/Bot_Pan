# Tentativa técnica — proxy do Bot_Pan ainda tentando usar a porta 80 no servidor

## Resumo executivo
Ao subir o stack no servidor, o container `bot_pan_proxy` continuou tentando bindar a porta `80`, gerando conflito com outro serviço já ativo no host.

## Sintoma observado
- `failed to bind host port 0.0.0.0:80/tcp: address already in use`
- O proxy não inicia
- Backend e frontend sobem, mas o corte não conclui

## Causa provável
- O `docker-compose.yml` do servidor ainda está com `80:80`
- Ou o servidor não recebeu o commit mais recente que remove a porta 80
- Outra stack já usa a porta 80 e o proxy novo não deve competir com ela

## Correção necessária
- Confirmar no servidor que o `docker-compose.yml` não publica `80:80`
- Recarregar o código com `git pull`
- Recriar o proxy apenas em `443` e `3790`
- Se houver stack legada usando 80, manter a coexistência sem bindar a porta

## Próximo passo
- Validar o conteúdo do `docker-compose.yml` no servidor
- Rodar `docker-compose down` antes do novo `up`
- Subir novamente apenas com as portas liberadas para o Bot_Pan

## Observação
Esse erro não é de aplicação; é conflito de porta no host.
