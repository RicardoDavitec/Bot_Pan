# Resumo técnico das mudanças — 2026-05-06

Este documento resume e correlaciona as alterações realizadas no dia 2026-05-06, seu impacto no estado atual do desenvolvimento e próximos passos recomendados.

## Mudanças aplicadas hoje

- Backend: tornar expirações configuráveis e aumentar padrão do token de auto-login
  - `DEVICE_SIGNIN_TOKEN_EXPIRATION_DAYS` default 270 dias aplicado em [apps/backend/src/auth/auth.service.ts](apps/backend/src/auth/auth.service.ts)
  - `REFRESH_TOKEN_EXPIRATION_DAYS` parametrizado (backend config)

- Backend: aceitar campos do cadastro mobile e normalizar contato por CPF
  - `RegisterDto` atualizado para aceitar `supportOnly` e `contactCpfs` ([apps/backend/src/auth/dto/register.dto.ts](apps/backend/src/auth/dto/register.dto.ts))
  - `auth.service.register` agora normaliza `contactCpfs` e tenta vínculo automático ([apps/backend/src/auth/auth.service.ts](apps/backend/src/auth/auth.service.ts))

- Backend: endpoint de lookup por CPF para auxiliar preenchimento de contatos
  - `GET /contacts/lookup-by-cpf/:cpf` adicionado ([apps/backend/src/contacts/contacts.controller.ts](apps/backend/src/contacts/contacts.controller.ts))
  - Lógica de lookup em [apps/backend/src/contacts/contacts.service.ts](apps/backend/src/contacts/contacts.service.ts)

- Segurança / autorização
  - `Roles` decorator e `RolesGuard` adicionados ([apps/backend/src/auth/roles.decorator.ts](apps/backend/src/auth/roles.decorator.ts), [apps/backend/src/auth/roles.guard.ts](apps/backend/src/auth/roles.guard.ts))
  - `UsersController` protegido por role `ADMIN` e `PATCH /auth/me` sanitizado para impedir alteração de campos administrativos ([apps/backend/src/users/users.controller.ts](apps/backend/src/users/users.controller.ts), [apps/backend/src/auth/auth.controller.ts](apps/backend/src/auth/auth.controller.ts))

- Admin config (persistido em JSON)
  - Serviço de administração de configurações: [apps/backend/src/admin/config.service.ts](apps/backend/src/admin/config.service.ts)
  - Endpoints: `GET /admin/config` e `PUT /admin/config` ([apps/backend/src/admin/config.controller.ts](apps/backend/src/admin/config.controller.ts))
  - DTO de atualização: [apps/backend/src/admin/dto/update-config.dto.ts](apps/backend/src/admin/dto/update-config.dto.ts)

- Mobile / Web
  - Esqueleto de UI admin criado: [apps/web/src/admin/config.tsx](apps/web/src/admin/config.tsx)
  - README de integração: [apps/web/README_ADMIN_CONFIG.md](apps/web/README_ADMIN_CONFIG.md)

- Testes
  - Ajustes nos mocks e testes e2e para refletir novas chamadas e ordenações: [apps/backend/test/app.e2e-spec.ts](apps/backend/test/app.e2e-spec.ts)
  - Todos os testes backend passaram localmente após mudanças (7/7).

## Impacto no estado atual

- Redução de risco imediato no onboarding: `register` agora aceita os campos enviados pelo app (alinhamento mobile↔backend realizado).
- Melhor suporte operacional: administrador pode (via endpoint) ajustar expirações e política de senha (arquivo `config/app-settings.json` criado no backend).
- Melhor privacidade/UX: lookup por CPF devolve apenas `exists` + `name` para autopreenchimento sem expor dados sensíveis.
- Segurança: introduzido mecanismo básico de autorização por papel; porém falta propagar roles/guards em outras rotas sensíveis (próximo passo).

## Próximos passos recomendados (priorizados)

1. Finalizar autorização por papel nas rotas administrativas restantes (`contacts`, `devices`, `panic-events` administração). (Alta)
2. Integrar o esqueleto web no app real e proteger rota com autenticação/role `ADMIN`. (Média)
3. Publicar contrato API formalizado para `POST /auth/register`, `/contacts/*`, `/devices/sync`, `/panic-events` e executar testes de contrato. (Alta)
4. Atualizar documentação operacional com instruções de rollback e checklist para rollout de expirações configuráveis. (Média)

## Arquivos principais alterados hoje

- [apps/backend/src/auth/auth.service.ts](apps/backend/src/auth/auth.service.ts)
- [apps/backend/src/auth/dto/register.dto.ts](apps/backend/src/auth/dto/register.dto.ts)
- [apps/backend/src/contacts/contacts.controller.ts](apps/backend/src/contacts/contacts.controller.ts)
- [apps/backend/src/contacts/contacts.service.ts](apps/backend/src/contacts/contacts.service.ts)
- [apps/backend/src/auth/roles.decorator.ts](apps/backend/src/auth/roles.decorator.ts)
- [apps/backend/src/auth/roles.guard.ts](apps/backend/src/auth/roles.guard.ts)
- [apps/backend/src/users/users.controller.ts](apps/backend/src/users/users.controller.ts)
- [apps/backend/src/admin/config.service.ts](apps/backend/src/admin/config.service.ts)
- [apps/backend/src/admin/config.controller.ts](apps/backend/src/admin/config.controller.ts)
- [apps/web/src/admin/config.tsx](apps/web/src/admin/config.tsx)
- [apps/backend/test/app.e2e-spec.ts](apps/backend/test/app.e2e-spec.ts)

---
Arquivo gerado automaticamente para registrar as evidências das mudanças realizadas em 06/05/2026.
