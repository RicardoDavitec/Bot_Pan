# Centro de Distribuicao Mobile

Fluxo operacional para publicar APK a usuarios autenticados e arquivar AAB/IPA como backup de lojas.

## Tipos de artefato

| Tipo | Formato | Quem baixa | Uso |
|------|---------|------------|-----|
| Distribuivel | APK | Usuarios logados (`/portal/app`) | Instalacao direta Android |
| Arquivo de loja | AAB | Somente admin | Upload Google Play Console |
| Arquivo de loja | IPA | Somente admin | Upload App Store Connect |

AAB e IPA **nao** aparecem no portal de usuarios.

## Build local

```bash
# APK (distribuivel)
npm run build:mobile:apk:vitaguard

# AAB (arquivo de loja)
npm run build:mobile:aab:vitaguard
```

Saidas versionadas em `releases/mobile/apk/` e `releases/mobile/aab/`.

## Publicacao via painel admin

1. Acesse `/admin/distribuicao`.
2. Aba **Distribuicao APK**: upload, defina publico e marque **Publicar** para disponibilizar no portal.
3. Aba **Arquivo de Lojas**: upload de AAB ou IPA, controle status (`PENDING`, `UPLOADED`, `PUBLISHED`).

## CI (GitHub Actions)

Workflow: `.github/workflows/mobile-release.yml` (manual `workflow_dispatch`).

Secrets necessarios no repositorio GitHub:

| Secret | Valor |
|--------|-------|
| `RELEASE_UPLOAD_TOKEN` | Mesmo valor de `RELEASE_UPLOAD_TOKEN` no `.env` do servidor |
| `RELEASE_API_URL` | URL base da API em producao (ex.: `https://api-panico.franca.sp.gov.br`) |

Configurar via GitHub: **Settings → Secrets and variables → Actions → New repository secret**

Ou via CLI (apos `gh auth login`):

```bash
gh secret set RELEASE_UPLOAD_TOKEN --body "$(grep '^RELEASE_UPLOAD_TOKEN=' .env | cut -d= -f2)"
gh secret set RELEASE_API_URL --body "https://api-panico.franca.sp.gov.br"
```

Variavel de ambiente no backend (docker-compose / `.env`): `RELEASE_UPLOAD_TOKEN`.

## Erro 413 no upload (Request Entity Too Large)

O APK atual tem cerca de **65 MB** e tende a crescer com novos recursos. O limite padrao do nginx do host (1 MB) e insuficiente.

**Limites configurados no projeto (cadeia completa):**

| Camada | Limite |
|--------|--------|
| Nginx host (`/etc/nginx/nginx.conf`) | 512 MB |
| Nginx frontend Docker | 512 MB |
| Backend (multer + validacao) | 512 MB |

Upload grava em disco temporario (`releases/_tmp/`) e move para storage final — nao carrega o arquivo inteiro na RAM.

Ajuste obrigatorio em **producao** (host Ubuntu):

```nginx
# /etc/nginx/nginx.conf — dentro do bloco http {
client_max_body_size 512m;
```

Depois: `sudo nginx -t && sudo systemctl reload nginx`

Referencia no repo: [`docker/proxy/nginx_host_panico.conf`](../../docker/proxy/nginx_host_panico.conf) e [`docker/frontend/nginx.conf`](../../docker/frontend/nginx.conf).

### Monitoramento de disco

Artefatos ficam no volume Docker `backend_releases` (`/app/releases`). Com APK ~65 MB e historico de versoes, acompanhe espaco livre periodicamente:

```bash
docker exec bot_pan-backend-1 du -sh /app/releases
df -h /var/lib/docker/volumes/
```

## Portal do usuario

Usuarios com role `USER` (titulares e contatos) acessam:

- `/portal/app` — download de APK publicado
- `/portal/documentos` — documentos publicos integrados

Admins continuam em `/admin`; tambem podem usar o portal se necessario.
