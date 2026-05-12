# Tentativa 2026-05-12 - Prisma db push com erro de DATABASE_URL e porta

## Contexto
- Comando executado: `npm run db:push` em `apps/backend`
- Objetivo: aplicar alteracoes recentes do `schema.prisma` no banco local

## Tentativa executada
1. Execucao direta de `npm run db:push` em `apps/backend`.
2. Execucao com carregamento do `.env` da raiz no shell.
3. Validacao de servico `db` via `docker compose ps db`.
4. Execucao com `DATABASE_URL` explicita apontando para a porta publicada correta.

## Falhas observadas
- Erro inicial `P1012`: `Environment variable not found: DATABASE_URL`.
- Apos carregar variaveis, erro `P1001`: `Can't reach database server at localhost:5432`.

## Causa raiz
- O comando rodou em `apps/backend` sem `DATABASE_URL` no escopo local do processo.
- O PostgreSQL do compose estava publicado em `5532`, enquanto a URL usada apontava para `5432`.

## Correcao aplicada
- Confirmada porta publicada do banco em `docker-compose.yml`: `5532:5432`.
- Executado com sucesso:

```bash
cd apps/backend
DATABASE_URL='postgresql://botpan:botpan@localhost:5532/botpan' npm run db:push
```

## Resultado
- `Prisma db push` concluido com sucesso.
- Schema sincronizado no banco.
- Prisma Client regenerado.

## Proximo item do plano
- Prosseguir para implementacao da Fase 1 do frontend (`apps/web`) conforme checklist.
