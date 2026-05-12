# Decisao - Fase 0.1

## Tema
Modelagem de autorizacao para cadastro e aprovacao de contas no frontend/admin.

## Data
2026-05-12

## Decisao tomada
- Manter `ADMIN` como perfil administrativo operacional.
- Introduzir `ADMIN_MASTER` como perfil separado para acoes sensiveis.
- Exigir aprovacao de `ADMIN_MASTER` para ativacao de conta criada via `signUp`.
- Tratar `signUp` como fluxo publico com conta inicial em estado pendente.

## Regras funcionais aprovadas
1. `signUp` cria conta com estado `PENDING`.
2. Conta `PENDING` nao acessa area administrativa.
3. Somente `ADMIN_MASTER` pode aprovar/reprovar (`PENDING -> ACTIVE` ou `PENDING -> REJECTED`).
4. `ADMIN` comum pode operar o painel, mas nao aprova cadastros.

## Impacto tecnico
- Backend: `role` deve contemplar `ADMIN_MASTER` e endpoints de aprovacao devem validar este papel.
- Frontend: guardas de rota por role e mensagens de estado para conta pendente/rejeitada.
- Auditoria: registrar aprovador, acao e data/hora nas operacoes de aprovacao.

## Proximo item do plano
Fase 0.2 - Definir estados de conta no banco (`PENDING`, `ACTIVE`, `REJECTED`) e transicoes permitidas.
