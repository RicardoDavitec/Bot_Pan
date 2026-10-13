# TENTATIVA 2026-10-13 — Deploy S0 no VM067: seed aborta com P2002 (cpf)

## Tentativa executada

`./scripts/deploy-s0-auditoria.sh` no servidor (VM067), no clone do Bot_Pan — fechamento da S0
(Auditoria Corretiva): pull, build, `migrate deploy`, seed, jest, `up`, health e aceite SQL.

## Falha observada

- Migrations `20261013120000_s0p3_unaccent_busca_nome` e `20261013140000_s0p5_sigs_search_flag`
  **aplicadas com sucesso**.
- Seed abortou com `PrismaClientKnownRequestError P2002` — unique constraint em `User.cpf` —
  no `upsert` de `seedTestProfiles` (`seed.ts:136`).
- Com `set -euo pipefail`, o script parou: **jest, `docker compose up`, `/health` e o aceite SQL
  não rodaram** — o servidor seguiu com o backend antigo no ar.

## Causa raiz

O upsert usa `where: { email }` e inclui `cpf: '900000000' + seq` só no ramo `create`. A base de
teste (descartável, mas persistente desde 30/09) tinha linhas de testes manuais anteriores com o
mesmo CPF sintético e e-mail diferente — provável residuo dos cadastros do UAT de 01/10. E-mail
não casa → cai no `create` → CPF colide → P2002. `phone` não é único; só `cpf` é (`schema.prisma:42`).

## Mudança aplicada (solução)

`apps/backend/prisma/seed.ts`: upsert manual em três ramos —
1. e-mail existe → `update` pela linha (comportamento original);
2. e-mail não existe **mas o CPF sim** → **adota** a linha existente (`update` por id, gravando o
   e-mail canônico do perfil), preservando o id e os vínculos já criados no UAT, com
   `console.warn` visível do e-mail adotado;
3. nenhum dos dois → `create`.

Efeito colateral assumido (base de teste): a linha adotada passa a ter senha do
`SEED_DEFAULT_PASSWORD` e dados do perfil de teste.

## Efeito funcional (checklist)

- S0 continua `[~]` (5/5 P `[x]` no código) até o rerun do deploy com jest/up/aceite verdes.
- Observações do UAT com backend antigo (busca sem resultado local/SIGS) são **inconclusivas**:
  o `up` não aconteceu; revalidar após o redeploy.

## Próximo passo

1. Commit + push do fix de seed.
2. Usuário reroda `./scripts/deploy-s0-auditoria.sh` no VM067 e devolve a saída
   (jest, `/health`, aceite SQL S0.P3).
3. Verde → marcar S0 `[x]`, documentar correções e encerrar a sessão da fase.
