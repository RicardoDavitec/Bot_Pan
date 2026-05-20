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

Configuracao necessaria:

1. Copie `.env.example` para `.env.local` em `apps/web/`.
2. Preencha `VITE_GOOGLE_MAPS_API_KEY` com uma chave valida da Google Maps JavaScript API.
3. Reinicie o frontend (`npm run dev --workspace=@bot-pan/web`).

Sem a variavel definida, a pagina continua funcional com fallback visual, mas sem renderizar mapa.
