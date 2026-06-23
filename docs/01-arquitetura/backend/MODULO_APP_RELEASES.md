# Modulo app-releases

Backend: `apps/backend/src/app-releases/`

## Storage

- Disco: `/app/releases` (volume Docker `backend_releases`)
- Upload temporario: `/app/releases/_tmp/` (multer `diskStorage`, stream SHA256)
- Limite de arquivo: **512 MB** (APK ~65 MB hoje, margem para crescimento)
- Metadados: tabela Prisma `AppRelease`

## Endpoints principais

| Metodo | Rota | Descricao |
|--------|------|-----------|
| GET | `/app-releases/latest?platform=ANDROID&variant=vitaguard` | Versao publicada mais recente (mobile, sem auth) |
| GET | `/app-releases` | Lista APK publicados (portal) |
| GET | `/app-releases/:id/download` | Download APK (portal) |
| GET | `/admin/app-releases` | Lista todos (admin) |
| GET | `/admin/app-releases/store-archives` | Lista AAB/IPA |
| POST | `/admin/app-releases` | Upload manual |
| POST | `/admin/app-releases/ci` | Upload CI (`X-Release-Token`) |

## Regras de dominio

- `DISTRIBUTABLE` → somente `ANDROID` + `APK`
- `STORE_ARCHIVE` → `AAB` + `GOOGLE_PLAY` ou `IPA` + `APP_STORE`
- Portal nunca expoe `STORE_ARCHIVE`

## Auditoria

Acoes registradas em `AuditLog`: upload, publish, update, delete, download admin.
