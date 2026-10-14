# Tentativa tecnica - 2026-05-06 - Deploy backend com baseline Prisma e PM2

## Tentativa executada
- Criacao e execucao de script helper de deploy para backend com foco em:
  - validacao de `DATABASE_URL`
  - backup do banco com `pg_dump`
  - baseline de migration Prisma `00000000000000_init`
  - `prisma migrate deploy`
  - `prisma generate` + `npm run build`
  - start/restart via PM2

## Falha ou resultado observado
- Falha inicial ao executar `deploy-helper.sh /apps/backend` por comando inexistente no PATH (`exit 127`).
- Falha no backup com `pg_dump` quando a URL continha query de schema em formato nao aceito pelo dump.
- Falha de build por dependencias ausentes quando o script rodava `npm ci` dentro de `apps/backend` (monorepo com workspaces).
- Falha complementar com `nest: not found` por instalacao sem dependencias de desenvolvimento.
- Estado transitorio de `pm2` como `errored` apos start inicial.

## Mudanca aplicada
- Criada versao segura e idempotente do script em `/tmp/deploy-helper-safe.sh` com ajustes:
  - remocao de `schema` apenas para `pg_dump`, mantendo `DATABASE_URL` completa para Prisma;
  - etapa de `migrate resolve --applied` condicional (executa somente se migration estiver pendente);
  - deteccao de monorepo e instalacao de dependencias na raiz;
  - instalacao na raiz com dev deps (`npm ci --include=dev`) para garantir `nest build`.
- Reexecucao do deploy com banco informado no ambiente:
  - host `172.21.31.167:5532`
  - database `botpan`
- Correcao de processo PM2 com recriacao explicita de `bot_pan_backend` e `--cwd` no backend.

## Evidencias tecnicas
- Backup gerado com sucesso:
  - `/tmp/botpan-backup-202605061247.dump`
- Migration baseline validada:
  - `apps/backend/prisma/migrations/00000000000000_init/migration.sql`
- `prisma migrate deploy`: sem pendencias
- `npm run build` do backend: OK
- `pm2 status bot_pan_backend`: online
- Health check local:
  - `GET http://127.0.0.1:3690/health`
  - resposta: `{"ok":true,"db":"ok","service":"bot-pan-backend"}`

## Proximo item do plano/checklist
1. Versionar baseline Prisma e este registro tecnico no git.
2. Publicar commit e push com o estado final da execucao.
3. Encerrar sessao com resumo operacional do dia.
