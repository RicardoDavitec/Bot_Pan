# TENTATIVA 2026-05-15 — Prisma migrate deploy + build/up/restart Docker

## Tentativa executada
- Aplicar migration no banco do servidor local (Postgres do compose):
  - `DATABASE_URL=postgresql://botpan:botpan@localhost:5532/botpan npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma`
- Em seguida, compilar, buildar, subir e reiniciar dockers:
  - build backend/web
  - `docker compose build backend frontend`
  - `docker compose up -d db backend frontend`
  - `docker compose restart backend frontend`

## Falhas/resultados observados
1. `prisma migrate deploy` falhou com `P3018`:
   - migration `20260515100000_add_service_to_user`
   - erro SQL `42P01: relation "user" does not exist`
2. Após corrigir SQL, deploy falhou com `P3009`:
   - migration ficou marcada como failed na tabela de migrations
3. Build Docker (frontend) falhou com TypeScript:
   - `apps/web/src/layouts/admin-layout.tsx`
   - `TS7031: Binding element 'isActive' implicitly has an 'any' type`

## Mudanças aplicadas
- Corrigido SQL da migration:
  - `apps/backend/prisma/migrations/20260515100000_add_service_to_user/migration.sql`
  - de `ALTER TABLE "user" ...` para `ALTER TABLE "User" ...`
- Resolvido estado de migration failed:
  - `npx prisma migrate resolve --rolled-back 20260515100000_add_service_to_user ...`
  - reaplicado `npx prisma migrate deploy ...`
- Ajuste de tipagem no web para eliminar `TS7031`:
  - `apps/web/src/layouts/admin-layout.tsx`
  - criado helper `navClass` com tipagem explícita `{ isActive: boolean }`

## Resultado final
- `prisma migrate deploy` concluído com sucesso.
- Build local do web concluído com sucesso.
- `docker compose build backend frontend` concluído com sucesso.
- Serviços reiniciados e saudáveis:
  - `GET http://localhost:3690/health` => `{"ok":true,"db":"ok","service":"bot-pan-backend"}`
  - `HEAD http://localhost:3691` => `HTTP/1.1 200 OK`

## Próximo item do plano/checklist
- Seguir para `Publicar imagens e validar compose (Dockers)` quando houver autorização para publicação.
