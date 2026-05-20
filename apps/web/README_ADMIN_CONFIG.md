Admin Config UI (esqueleto)

Este é um esqueleto simples de interface administrativa que consome os endpoints:

- `GET /admin/config` — retorna as configurações atuais
- `PUT /admin/config` — atualiza as configurações

Instruções rápidas:

1. O aplicativo web atualmente está em estado de placeholder (`npm run dev` não inicia um servidor real).
2. Para integrar este componente em uma aplicação React/SPA, importe `apps/web/src/admin/config.tsx` e monte em uma rota protegida para administradores.
3. Autenticação: o endpoint backend exige `Bearer` JWT com usuário `ADMIN`. Em ambientes de desenvolvimento, ela pode ser simulada via cookie/servidor de desenvolvimento.

Campos:
- `deviceSigninTokenExpirationDays` — dias para expiração do token de dispositivo (padrão 270)
- `refreshTokenExpirationDays` — dias para expiração do refresh token (padrão 7)
- `passwordExpirationMonths` — meses para expiração de senha (padrão 9)
- `passwordMinLength` — tamanho mínimo da senha (padrão 8)

## Painel de Eventos com Mapa (novo)

O painel operacional agora abre em `/admin` com mapa ao vivo.

### Configuracao local (desenvolvimento)

1. Copie `.env.local.example` para `.env.local` em `apps/web/`:
   ```bash
   cp apps/web/.env.local.example apps/web/.env.local
   ```
2. Edite `.env.local` e preencha `VITE_GOOGLE_MAPS_API_KEY` com sua chave da Google Maps JavaScript API:
   - Gere a chave em https://console.cloud.google.com -> APIs -> Google Maps JavaScript API
   - Configure restricoes de dominio para localhost (desenvolvimento)
3. Reinicie o frontend:
   ```bash
   npm run dev --workspace=@bot-pan/web
   ```

### Configuracao Docker (producao)

1. No servidor/host, crie arquivo `.env` na raiz ou exporte variavel:
   ```bash
   export VITE_GOOGLE_MAPS_API_KEY="sua-chave-de-producao"
   ```
2. Rebuild e reinicie o frontend:
   ```bash
   docker compose build --no-cache frontend
   docker compose up -d frontend
   ```
3. O Dockerfile injetara a chave no build do Vite automaticamente.

**Nota:** `.env` e `.env.local` nao sao versionados (ver `.gitignore`). Sem a variavel definida, o painel funciona com fallback visual, mas o mapa nao renderiza.
