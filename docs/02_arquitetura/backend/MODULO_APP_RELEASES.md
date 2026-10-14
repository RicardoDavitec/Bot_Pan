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
| GET | `/app-releases/latest?platform=ANDROID&variant=vitaguard` | Versao publicada mais recente + `minSupportedBuild` (mobile, sem auth) |
| GET | `/app-releases` | Lista APK publicados que o usuario logado pode ver (publico da release) |
| GET | `/app-releases/:id/download` | Download APK (portal) |
| GET | `/admin/app-releases` | Lista todos (admin) |
| GET | `/admin/app-releases/store-archives` | Lista AAB/IPA |
| POST | `/admin/app-releases` | Upload manual |
| POST | `/admin/app-releases/ci` | Upload CI (`X-Release-Token`) |

## Regras de dominio

- `DISTRIBUTABLE` → somente `ANDROID` + `APK`
- `STORE_ARCHIVE` → `AAB` + `GOOGLE_PLAY` ou `IPA` + `APP_STORE`
- Portal nunca expoe `STORE_ARCHIVE`

## Publico da release (PF6 — 30/09/2026)

Campos `audienceRoles` (`TITULAR`, `CONTATO`, `CUIDADOR`, `OPERADOR`) e `audienceContacts` (booleano). Substituem `targetAudience` (`ALL`/`USER`/`CONTACT`), removido.

- Lista vazia e `audienceContacts = false` → todos os perfis.
- O usuario ve a release se o `role` dele estiver na lista **ou** se `audienceContacts = true` e ele tiver `contact = true`.
- `ADMIN_MASTER` ve tudo pelo painel admin.
- Upload multipart: `audienceRoles` como lista separada por virgula (`TITULAR,CUIDADOR`) e `audienceContacts` como `true`/`false`. `PATCH` aceita JSON (`audienceRoles: []`, `audienceContacts: false`).
- Painel **Centro de Distribuicao**: caixas por perfil + «Quem ja e contato de alguem»; coluna «Publico» na tabela.

## Build minimo suportado

`GET /app-releases/latest` devolve `minSupportedBuild` (env `APP_MIN_SUPPORTED_BUILD`, padrao **65** = APK 2.24, primeiro sem campos legados). APK a partir do 2.24 com build menor que esse valor abre «Atualizacao obrigatoria» sem «Agora nao» e volta a consultar a cada abertura. APK anterior ignora o campo e ve a atualizacao comum; como a API recusa campos desconhecidos (`forbidNonWhitelisted`), a reinstalacao desses aparelhos e obrigatoria.

Pendente em PF5: log de download (`AppReleaseDownload`), multi-app, aprovacao por ramo e relatorio.

## Auditoria

Acoes registradas em `AuditLog`: upload, publish, update, delete, download admin.
