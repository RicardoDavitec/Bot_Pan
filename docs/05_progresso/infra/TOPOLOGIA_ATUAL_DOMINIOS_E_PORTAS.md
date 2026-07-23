# Topologia atual de dominios e portas

## Contexto
- Sistema legado desabilitado no servidor principal.
- Encaminhamento oficial no Nginx principal:
  - `panico.franca.sp.gov.br` -> `172.21.31.167:3691`
  - `api-panico.franca.sp.gov.br` -> `172.21.31.167:3690`

## Mapeamento oficial

| Dominio / Acesso | IP de Entrada | Porta de Entrada | Proxy (Nginx) | Destino | Servico Final | Porta Final |
| --- | --- | --- | --- | --- | --- | --- |
| panico.franca.sp.gov.br | 170.231.100.167 | 443 | 172.21.31.167 | Frontend | Bot_Pan/frontend | 3691 |
| api-panico.franca.sp.gov.br | 170.231.100.167 | 443 | 172.21.31.167 | Backend | Bot_Pan/backend | 3690 |

## Direcionamento por modulo
- App Mobile -> `https://api-panico.franca.sp.gov.br` -> Backend -> Banco PostgreSQL (porta 5432 na rede interna)
- Painel Web -> `https://panico.franca.sp.gov.br` -> Frontend -> Backend -> Banco PostgreSQL (porta 5432 na rede interna)

## Observacoes de implementacao
- O backend do Bot_Pan deve permanecer publicado no host em `3690`.
- O frontend do Bot_Pan deve permanecer publicado no host em `3691`.
- O banco de dados nao deve ser exposto publicamente; uso interno na rede Docker.
- Em ambiente local de desenvolvimento, manter CORS com `localhost:3691` e dominio API oficial quando necessario.

## Snapshot operacional validado (2026-04-23)
- Servico `bot_pan_backend`: `0.0.0.0:3690->3690/tcp`
- Servico `bot_pan_postgres`: `0.0.0.0:5532->5432/tcp`
- Conexao DBeaver homologada para o Bot_Pan: `172.21.31.167:5532`, database `botpan`, usuario `botpan`
- Observacao: a porta `5535` no host pertence a outro stack e nao deve ser usada para o Bot_Pan.
