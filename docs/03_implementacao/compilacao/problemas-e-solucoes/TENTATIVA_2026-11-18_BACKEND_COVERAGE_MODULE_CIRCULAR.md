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
curl -fsS http://127.0.0.1:3690/health
```

## Sequência — migration S140.P4 (P3018)

A SQL usava `"panic_events"`; no banco a tabela é `"PanicEvent"`. Após corrigir o arquivo:

```bash
git pull
# serviço compose = "backend" (nao o container name bot_pan_backend)
docker compose cp apps/backend/prisma/migrations/20261118111000_f2_s140_p4_camouflage_chat_opt_in/migration.sql \
  backend:/app/apps/backend/prisma/migrations/20261118111000_f2_s140_p4_camouflage_chat_opt_in/migration.sql
docker compose exec -T backend npx prisma migrate resolve --rolled-back 20261118111000_f2_s140_p4_camouflage_chat_opt_in --schema apps/backend/prisma/schema.prisma
docker compose exec -T backend npx prisma migrate deploy --schema apps/backend/prisma/schema.prisma
```

## 400 ao Salvar configuracoes

O GET `/admin/config` devolve `coverageLevel`. O PUT reenviava o campo; `forbidNonWhitelisted` → 400.
Correcao: DTO aceita o campo; controller e painel descartam (troca so via PUT `/coverage/level`).
