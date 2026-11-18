# Tentativa 2026-11-18 — Backend restart loop: CoverageModule imports[0] undefined

## Sintoma

- `bot_pan_backend` em `Restarting (1)`, restarts altos, exit=1, sem OOM.
- `curl :3690/health` → connection refused → nginx host **502 Bad Gateway**.
- Log Nest:

```text
Nest cannot create the CoverageModule instance.
The module at index [0] of the CoverageModule "imports" array is undefined.
Scope [AppModule -> AuthModule -> UsersModule]
```

## Causa

Ciclo de módulos introduzido em F2.S140:

`AuthModule` → `UsersModule` → `CoverageModule` → `AuthModule`

No boot, `AuthModule` ainda não estava definido quando `CoverageModule` lia `imports[0]`.

## Correção

- `CoverageModule`: `forwardRef(() => AuthModule)` e `forwardRef(() => SamuModule)`.
- `UsersModule`: `forwardRef(() => CoverageModule)`.
- `AuthModule`: `forwardRef(() => UsersModule)`.

## Deploy

```bash
git pull
docker compose up -d --build backend frontend
# se houver migration pendente S140.P4:
docker compose exec -T backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma
curl -fsS http://127.0.0.1:3690/health
```
