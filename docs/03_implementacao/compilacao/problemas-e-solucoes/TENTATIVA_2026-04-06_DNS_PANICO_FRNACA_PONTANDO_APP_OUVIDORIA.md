# Tentativa técnica — domínio apontando para aplicação externa

## Resumo executivo
O acesso a `https://panico.frnaca.sp.gov.br` está redirecionando para `https://appouvidoria.com.br/app/registro/?id_orgao=28`, o que indica que o DNS ou o encaminhamento externo do domínio está apontando para outro serviço, fora do projeto Bot_Pan.

## Sintoma observado
- O domínio informado abre uma aplicação externa
- O destino não pertence ao stack Bot_Pan

## Causa provável
- Registro DNS incorreto, ainda apontando para infraestrutura de terceiros
- Ou regra de proxy/publicação no provedor apontando para outro backend

## Impacto
- O proxy configurado no Bot_Pan não será alcançado pelo domínio enquanto o DNS estiver errado
- Qualquer ajuste em Docker, Nginx ou certificados não resolve esse sintoma sozinho

## Correção necessária
- Revisar o registro DNS do domínio oficial com a equipe de Infra
- Garantir que `panico.franca.sp.gov.br` aponte para o IP/host do proxy do Bot_Pan
- Confirmar que o proxy externo encaminha para `3791` e `3790`

## Próximo passo
- Validar com Infra o destino correto do CNAME/A/Proxy
- Repetir o teste somente depois da correção de DNS

## Observação
Esse problema é de publicação/direcionamento de domínio, não de aplicação.