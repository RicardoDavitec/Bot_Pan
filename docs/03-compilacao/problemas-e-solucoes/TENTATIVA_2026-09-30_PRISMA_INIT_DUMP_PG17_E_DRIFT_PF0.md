# Tentativa — Prisma PF0: migration init não reaplicável e drift no VM067

- **Data:** 2026-09-30
- **Escopo:** `apps/backend/prisma` · migration `20260930090000_pf0_perfis_opcao_b`
- **Checklist:** PF0.P1 / PF0.P3 ([plano](../../05_progresso/planos_ativos/correcao_perfis_contato_cuidador-29_09_26-16_47.md))
- **Status:** **CONTORNADO** (deploy em vez de reset; reparo de drift na migration nova)

## Tentativa

Validar o histórico completo de migrations numa base vazia (PGlite, PG17) antes de `prisma migrate reset` no servidor.

## Problemas

1. `00000000000000_init` é saída de `pg_dump` e contém:
   - os meta-comandos psql `\restrict` e `\unrestrict`;
   - `SET transaction_timeout`, que só existe no PG17 (o servidor roda `postgres:15`);
   - `OWNER TO botpan`;
   - `set_config('search_path','',false)` para a sessão inteira, que quebra a `_prisma_migrations`.

   Resultado: `migrate reset` numa base vazia falha.
2. Drift: o banco do VM067 tem colunas, tabela e índices que nenhuma migration cria (vieram de `db push` antigo): `User.account_status`, `PanicEvent.samu_attendance_id` e `samu_protocol`, a tabela `PanicEventAcknowledge` e nomes de índice.

## Mudança

- Migrations já aplicadas **não** foram editadas.
- A PF0 abre com um bloco idempotente (`ADD COLUMN IF NOT EXISTS`, `CREATE TABLE IF NOT EXISTS`, FK em bloco `DO`, `DROP` e `RENAME` de índice com `IF EXISTS`).
- O deploy usa `prisma migrate deploy` sobre a base existente, com o script `scripts/deploy-pf0-perfis.sh` rodando no estágio `builder` da imagem.
- O script aborta se `migrate status` listar a init como pendente (base sem baseline).

## Validação

No PGlite:

- histórico legado mais dados legados, depois PF0: aplicou;
- `prisma migrate diff` do banco para o schema: vazio;
- base vazia com todo o histórico: aplicou, depois de sanitizar a init numa cópia em `/tmp`, só para o teste;
- seed rodado duas vezes: OK.

## Lição

Nunca gravar um dump `pg_dump` como migration Prisma, e nunca usar `db push` em ambiente que também recebe `migrate deploy`.
