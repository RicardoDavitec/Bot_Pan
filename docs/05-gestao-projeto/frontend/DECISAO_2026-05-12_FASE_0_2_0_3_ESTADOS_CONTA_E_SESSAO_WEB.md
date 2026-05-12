# Decisao - Fase 0.2 e 0.3

## Tema
Estados de conta no backend e politica de sessao web para a SPA admin.

## Data
2026-05-12

## Decisoes tomadas
- Definidos estados de conta no contrato backend: `PENDING`, `ACTIVE`, `REJECTED`.
- Definida transicao permitida:
  - `PENDING -> ACTIVE` (aprovacao por `ADMIN_MASTER`)
  - `PENDING -> REJECTED` (reprovacao por `ADMIN_MASTER`)
  - `REJECTED -> ACTIVE` (reativacao excepcional por `ADMIN_MASTER`)
  - `ACTIVE -> REJECTED` (bloqueio administrativo por `ADMIN_MASTER`)
- Login bloqueado para `PENDING` e `REJECTED`.
- Politica de sessao web aprovada:
  - `accessToken` curto em memoria no frontend.
  - `refreshToken` com rotacao por `/auth/refresh`.
  - Alvo de implementacao da Fase 2: transporte do `refreshToken` em cookie `HttpOnly`.

## Impacto tecnico
- Backend:
  - Campo `accountStatus` adicionado no modelo de usuario.
  - Contrato de roles formalizado com `USER`, `ADMIN`, `ADMIN_MASTER`.
  - Regras de login passam a validar status de conta.
- Frontend:
  - Guardas/telas devem tratar mensagens de conta pendente e rejeitada.
  - Fluxo de sessao vai operar com token de acesso em memoria e renovacao dedicada.

## Pendencias para fases seguintes
- Fase 2: implementar endpoint e fluxo web com cookie `HttpOnly` de refresh.
- Fase 3: criar endpoints de aprovacao/reprovacao restritos a `ADMIN_MASTER`.
- Fase 3: auditar aprovacao com aprovador, acao e data/hora.

## Proximo item do plano
Fase 1.1 - Estruturar `apps/web` com scripts reais (`dev`, `build`, `preview`) e base SPA.
