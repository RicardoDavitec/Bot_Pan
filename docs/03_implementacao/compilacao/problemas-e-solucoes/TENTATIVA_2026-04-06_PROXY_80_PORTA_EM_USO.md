# Tentativa técnica — proxy do Bot_Pan falhou ao bindar a porta 80

## Resumo executivo
Ao subir o stack com `docker-compose up -d --build --force-recreate proxy backend frontend`, o container `bot_pan_proxy` não iniciou porque a porta `80` do host já estava em uso.

## Sintoma observado
- Erro de bind em `0.0.0.0:80/tcp`
- Mensagem: `address already in use`

## Causa provável
- Outra stack ou serviço já ocupa a porta `80` no servidor
- O proxy novo não pode tomar `80/443` enquanto essa porta estiver reservada

## Efeito
- `backend` e `frontend` sobem
- `proxy` falha ao iniciar por conflito de porta

## Próximo passo
- Identificar o processo atual que ocupa `80/443`
- Manter a stack legada online se ela for a responsável por essas portas
- Para Bot_Pan, usar um proxy alternativo ou aguardar a janela de troca DNS/publicação

## Observação
Se o objetivo for coexistir com a stack legada, o Bot_Pan não deve tentar bindar `80/443` até a migração de proxy estar autorizada.