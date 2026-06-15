# Portal web e RBAC

## Rotas

| Rota | Acesso | Descricao |
|------|--------|-----------|
| `/portal` | Autenticado + `portal.access` | Home do usuario |
| `/portal/app` | Autenticado + `portal.download` | Download APK |
| `/portal/documentos` | Autenticado + `portal.documents` | Hub de politicas |
| `/admin/*` | `ADMIN` / `ADMIN_MASTER` | Painel operacional |

## Capabilities (`webProfile.capabilities`)

Retornadas em `GET /api/auth/me` junto com `webProfile.isTitular` e `webProfile.isContact`.

Implementacao frontend: `apps/web/src/lib/permissions.ts`  
Guards: `RequireCapability` em `apps/web/src/components/route-guards.tsx`

## Redirect pos-login

- `ADMIN` / `ADMIN_MASTER` → `/admin`
- `USER` → `/portal/app`
