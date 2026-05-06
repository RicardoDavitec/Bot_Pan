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
