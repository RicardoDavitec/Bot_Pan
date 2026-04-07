# Verificação técnica — DNS e visibilidade externa do Bot_Pan

## Resumo executivo
Na verificação de hoje, o domínio `panico.franca.sp.gov.br` resolve para `172.21.28.255`, não para o host `172.21.31.167` onde a stack do Bot_Pan está rodando. O frontend responde internamente no servidor, o backend responde saudável dentro do container, mas o proxy público está reiniciando por erro de upstream.

## Resultados observados
- DNS do domínio: `172.21.28.255`
- HTTP em `http://panico.franca.sp.gov.br`: redireciona para HTTPS
- HTTPS em `https://panico.franca.sp.gov.br`: retorna `500 Internal Server Error`
- Frontend interno em `172.21.31.167:3791`: `200 OK`
- Backend interno no container: `{"ok":true,"db":"ok","service":"bot-pan-backend"}`
- Porta `3790` no host: não publicada externamente

## Diagnóstico
- O backend está saudável dentro do container
- O frontend está acessível internamente no host do servidor
- O proxy público não está operante porque o container `bot_pan_proxy` entra em ciclo de reinício
- O log do proxy mostra: `host not found in upstream "backend"`

## Impacto
- O domínio público ainda não espelha corretamente frontend e backend
- A visibilidade externa do Bot_Pan segue bloqueada pela configuração do proxy/DNS

## Próxima ação recomendada
- Corrigir o upstream do proxy para o nome de serviço válido no compose/rede Docker
- Revalidar o domínio após ajustar DNS/proxy
- Confirmar rota pública para frontend e backend antes de considerar o corte concluído
