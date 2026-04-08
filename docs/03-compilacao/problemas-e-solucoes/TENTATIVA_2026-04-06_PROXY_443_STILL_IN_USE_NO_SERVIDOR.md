# Tentativa técnica — proxy do Bot_Pan falhou ao bindar a porta 443

## Resumo executivo
Mesmo após remover a publicação da porta 80, o container `bot_pan_proxy` continuou falhando ao iniciar porque a porta `443` do host já está em uso no servidor.

## Sintoma observado
- `failed to bind host port 0.0.0.0:443/tcp: address already in use`
- O proxy não inicia
- Backend e frontend sobem, mas a publicação HTTPS fica bloqueada

## Causa provável
- Outro serviço ou stack já ocupa a porta 443 no host
- O proxy novo não pode competir com a publicação HTTPS já existente

## Correção necessária
- Identificar o processo que ocupa a porta 443
- Definir se o Bot_Pan vai coexistir com o serviço atual ou substituir a publicação HTTPS
- Se houver stack legada, manter isolamento e usar janela de troca para liberar 443

## Próximo passo
- Rodar `ss -ltnp | grep ':443'` no servidor
- Conferir o `docker ps` para ver se outro container já publica 443
- Decidir se o Bot_Pan usa 443 agora ou aguarda cutover

## Observação
Esse erro é de conflito de porta no host, não de build do aplicativo.
