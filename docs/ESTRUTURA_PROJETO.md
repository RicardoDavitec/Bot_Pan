# Estrutura do projeto Bot_Pan

## Raiz
- package.json
- README.md
- .env.example
- docker-compose.yml
- .gitignore
- .github/
- docs/
- apps/

## apps/backend
- src/main.ts
- src/app.module.ts
- src/common/
  - filters/
  - middleware/
  - utils/
- src/auth/
- src/users/
- src/contacts/
- src/device-tokens/
- src/panic-events/
- src/notifications/
- src/health/
- src/prisma/
- prisma/
- test/

## apps/web
- app/ ou src/
  - login
  - dashboard
  - users
  - contacts
  - panic-events
  - notifications
  - audit
- components/
- lib/
- styles/
- public/

## apps/mobile
- app/ ou src/
  - login
  - home
  - panic
  - contacts
  - history
  - settings
- components/
- services/
- lib/
- assets/

## docs
- ARQUITETURA.md
- CRONOGRAMA.md
- DECISOES.md
- CHECKLIST.md
- ESTRUTURA_PROJETO.md
- opcionalmente, subpastas de guias, setup e troubleshooting

## Regra de evolução
A estrutura deve crescer sem quebrar a separação entre produto, operação e conhecimento.
