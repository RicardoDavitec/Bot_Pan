## Plan: Refatoracao Frontend Profissional (Admin + Signup Autorizado)

Refatorar `apps/web` para uma SPA profissional com autenticacao robusta, separando claramente areas publicas e privadas. O fluxo sera: `signUp` permitido, mas com conta pendente ate liberacao por administrador master; area admin obrigatoriamente protegida por login/role; paginas de politicas/termos permanecem publicas e acessiveis por link direto.

**Steps**
1. Fase 0 - Definicao funcional e contrato de acesso (bloqueia demais fases)
2. Confirmar politicas de acesso: login admin obrigatorio no painel, `signUp` publico com estado pendente, aprovacao exclusiva por `ADMIN_MASTER`.
3. Definir regra de papeis no backend: manter `ADMIN` atual e introduzir `ADMIN_MASTER` para aprovacao/gestao sensivel.
4. Definir estrategia de sessao web: `accessToken` em memoria + `refreshToken` em cookie HttpOnly (recomendado) com renovacao por `/auth/refresh`.
5. Fase 1 - Estrutura base da SPA web (depende da Fase 0)
6. Evoluir `apps/web` para app React/TS com build real (`dev`, `build`, `preview`) e roteamento com React Router.
7. Criar arquitetura de rotas: `public/*`, `auth/*`, `admin/*`, com guarda por autenticacao e guarda por role.
8. Criar camadas base: `AuthProvider`, cliente HTTP com interceptors, tratamento unificado de 401/403.
9. Fase 2 - Autenticacao completa (depende da Fase 1)
10. Implementar pagina `SignIn` para administradores e usuarios autorizados (com mensagens claras para `conta pendente`).
11. Implementar `SignUp` publico: cadastro cria conta inativa/pendente e nao libera acesso administrativo.
12. Implementar fluxo de sessao: bootstrap com `/auth/me`, renovacao token com `/auth/refresh`, logout seguro com `/auth/logout`.
13. Implementar telas de estado de conta: pendente, rejeitada, ativa; incluir orientacao para contato/suporte.
14. Fase 3 - Painel administrativo profissional (depende da Fase 2)
15. Refatorar configuracoes atuais para `AdminConfigPage` protegida por `ADMIN`.
16. Criar modulo de gestao de usuarios para aprovacao de cadastros pendentes.
17. Implementar acoes de aprovacao/reprovacao por `ADMIN_MASTER`; admin comum so visualiza/gerencia operacao nao sensivel.
18. Adicionar trilha de auditoria de aprovacoes (quem aprovou, quando, qual usuario).
19. Fase 4 - Area publica e politicas (paralelo com Fase 3)
20. Manter paginas em `public/politicas/*` e adicionar secao publica de termos/responsabilidades no mesmo padrao estatico.
21. Garantir roteamento Nginx sem quebrar assets e sem exigir login em `/politicas/*` e `/termos/*`.
22. Incluir links publicos no frontend (rodape/cabecalho da pagina de login e app), sem acoplamento a sessao.
23. Fase 5 - Seguranca e hardening (depende das Fases 2-4)
24. Adicionar rate-limit para login e signup no backend; endurecer validacoes DTO e mensagens de erro.
25. Definir cookies de sessao com `Secure`, `HttpOnly`, `SameSite` adequado ao dominio final.
26. Revisar CORS e cabecalhos de seguranca no Nginx (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, CSP inicial).
27. Fase 6 - Validacao, rollout e documentacao (depende das Fases 3-5)
28. Executar testes de fluxo completo (signup pendente -> aprovacao master -> login -> acesso por role).
29. Validar cenarios de regressao: paginas publicas sem login, bloqueio de admin sem permissao, expiracao de sessao.
30. Atualizar documentacao de arquitetura/frontend e registrar tentativa tecnica caso haja ajustes de build/deploy.
31. Planejar rollout incremental: staging -> producao, com checklist e rollback.

**Relevant files**
- `/home/wsl/projetos/Bot_Pan/apps/web/package.json` — ativar pipeline real de desenvolvimento/build para SPA.
- `/home/wsl/projetos/Bot_Pan/apps/web/src/admin/config.tsx` — reaproveitar logica atual de configuracoes no novo modulo admin.
- `/home/wsl/projetos/Bot_Pan/apps/web/public/index.html` — ponto de entrada atual, migrar para shell SPA.
- `/home/wsl/projetos/Bot_Pan/apps/web/public/politicas/index.html` — manter hub publico de politicas.
- `/home/wsl/projetos/Bot_Pan/apps/web/public/politicas/privacidade/index.html` — manter publico.
- `/home/wsl/projetos/Bot_Pan/apps/web/public/politicas/permissoes/index.html` — manter publico.
- `/home/wsl/projetos/Bot_Pan/apps/web/public/politicas/exclusao-conta/index.html` — manter publico.
- `/home/wsl/projetos/Bot_Pan/docker/frontend/nginx.conf` — separar fallback SPA de rotas publicas estaticas e reforcar headers.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/auth/auth.controller.ts` — endpoints login/register/refresh/logout/me/change-password.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/auth/auth.service.ts` — regra de emissao/renovacao de token e status de conta.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/auth/roles.guard.ts` — enforcement de papeis para area admin.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/auth/roles.decorator.ts` — declarar `ADMIN`/`ADMIN_MASTER` nas rotas.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/admin/config.controller.ts` — referencia de endpoint admin protegido.
- `/home/wsl/projetos/Bot_Pan/apps/backend/src/users/users.controller.ts` — base para endpoints de aprovacao/gestao de usuarios.
- `/home/wsl/projetos/Bot_Pan/apps/backend/prisma/schema.prisma` — adicionar campos/estado de aprovacao e eventual role `ADMIN_MASTER`.

**Verification**
1. Web build/execucao: `apps/web` sobe localmente com rotas `/login`, `/signup`, `/admin`, `/politicas/privacidade` sem 404 indevido.
2. Seguranca de rota: usuario anonimo nao acessa `/admin/*`; usuario sem role correta recebe 403 e redirecionamento adequado.
3. Fluxo de aprovacao: cadastro novo fica pendente, nao loga em area restrita ate aprovacao de `ADMIN_MASTER`.
4. Fluxo admin master: aprovar/reprovar usuario altera estado imediatamente e gera auditoria.
5. Paginas publicas: links de politicas e termos funcionam sem autenticacao e permanecem acessiveis via URL direta.
6. Sessao: refresh token renova acesso sem quebrar UX; logout invalida sessao e remove acesso protegido.
7. Hardening: rate-limit em login/signup funcionando; headers de seguranca presentes nas respostas do frontend.

**Decisions**
- Confirmado com o usuario: `signUp` existira junto com criacao por admin, mas depende de liberacao por administrador master.
- Incluido no escopo: autenticacao admin profissional, aprovacao de cadastro, segregacao rotas publicas x privadas, endurecimento basico de seguranca.
- Excluido desta entrega: app mobile, IAM externo (SSO/OAuth), redesign visual completo de branding (pode virar fase posterior).
- Assuncao de trabalho: paginas de politicas/termos permanecem publicas e estaticas em `public/`.
- Ritmo de commit definido: registrar commit ao final de cada fase completa (`Fase 0`, `Fase 1`, `Fase 2`, ...).

**Further Considerations**
1. Definir se `ADMIN_MASTER` sera role separada no banco ou flag em `User` (recomendacao: role separada para simplificar guards/auditoria).
2. Definir SLA de aprovacao de cadastro (manual imediato, janela diaria, ou fluxo com notificacao) para evitar conta pendente sem retorno.
3. Se houver futura area de usuario comum logado, reservar namespace de rotas desde ja (`/app/*`) para evitar retrabalho.

**Execution Checklist (Sem PRs)**
- [x] Fase 0.1: Confirmar modelagem de autorizacao (`ADMIN_MASTER` como role separada) e regras de aprovacao.
  <!-- glpi: plan_start="2026-05-12 07:45:00" plan_end="2026-05-12 08:00:00" real_start="2026-05-12 07:45:00" real_end="2026-05-12 08:00:00" temporal_source="correlated" -->
- [x] Fase 0.2: Definir estados de conta no banco (`PENDING`, `ACTIVE`, `REJECTED`) e transicoes permitidas.
  <!-- glpi: plan_start="2026-05-12 08:00:00" plan_end="2026-05-12 08:15:00" real_start="2026-05-12 08:00:00" real_end="2026-05-12 08:15:00" temporal_source="correlated" -->
- [x] Fase 0.3: Definir politica de sessao web (refresh token via cookie HttpOnly + access token curto).
  <!-- glpi: plan_start="2026-05-12 08:15:00" plan_end="2026-05-12 08:30:00" real_start="2026-05-12 08:15:00" real_end="2026-05-12 08:30:00" temporal_source="correlated" -->
- [x] Fase 1.1: Estruturar `apps/web` com scripts reais (`dev`, `build`, `preview`) e base SPA.
  <!-- glpi: plan_start="2026-05-12 08:30:00" plan_end="2026-05-12 08:45:00" real_start="2026-05-12 08:30:00" real_end="2026-05-12 08:45:00" temporal_source="correlated" -->
- [x] Fase 1.2: Implementar roteamento (`/login`, `/signup`, `/admin/*`, `/politicas/*`, `/termos/*`).
  <!-- glpi: plan_start="2026-05-13 07:45:00" plan_end="2026-05-13 08:00:00" real_start="2026-05-13 07:45:00" real_end="2026-05-13 08:00:00" temporal_source="correlated" -->
- [x] Fase 1.3: Implementar guardas de autenticacao/role e redirecionamento padrao 401/403.
  <!-- glpi: plan_start="2026-05-13 08:00:00" plan_end="2026-05-13 08:05:00" real_start="2026-05-13 08:00:00" real_end="2026-05-13 08:05:00" temporal_source="interpolated" -->
- [x] Fase 2.1: Implementar `SignIn` com tratamento de conta pendente/rejeitada.
  <!-- glpi: plan_start="2026-05-13 08:05:00" plan_end="2026-05-13 08:20:00" real_start="2026-05-13 08:05:00" real_end="2026-05-13 08:20:00" temporal_source="correlated" -->
- [x] Fase 2.2: Implementar `SignUp` publico com criacao de conta pendente.
  <!-- glpi: plan_start="2026-05-13 08:20:00" plan_end="2026-05-13 08:35:00" real_start="2026-05-13 08:20:00" real_end="2026-05-13 08:35:00" temporal_source="correlated" -->
- [x] Fase 2.3: Integrar `/auth/me`, `/auth/refresh`, `/auth/logout` no ciclo de sessao.
  <!-- glpi: plan_start="2026-05-13 08:35:00" plan_end="2026-05-14 08:20:00" real_start="2026-05-13 08:35:00" real_end="2026-05-14 08:20:00" temporal_source="interpolated" -->
- [x] Fase 3.1: Refatorar painel atual para `AdminConfigPage` protegido por role.
  <!-- glpi: plan_start="2026-05-14 08:20:00" plan_end="2026-05-14 08:35:00" real_start="2026-05-14 08:20:00" real_end="2026-05-14 08:35:00" temporal_source="correlated" -->
- [x] Fase 3.2: Criar tela de aprovacao de usuarios pendentes.
  <!-- glpi: plan_start="2026-05-14 08:35:00" plan_end="2026-05-14 08:50:00" real_start="2026-05-14 08:35:00" real_end="2026-05-14 08:50:00" temporal_source="correlated" -->
- [x] Fase 3.3: Restringir aprovacao/reprovacao para `ADMIN_MASTER`.
  <!-- glpi: plan_start="2026-05-14 08:50:00" plan_end="2026-05-14 08:55:00" real_start="2026-05-14 08:50:00" real_end="2026-05-14 08:55:00" temporal_source="interpolated" -->
- [x] Fase 3.4: Registrar auditoria de aprovacao (usuario alvo, aprovador, data/hora, acao).
  <!-- glpi: plan_start="2026-05-14 08:55:00" plan_end="2026-05-14 09:10:00" real_start="2026-05-14 08:55:00" real_end="2026-05-14 09:10:00" temporal_source="correlated" -->
- [x] Fase 4.1: Manter `public/politicas/*` e adicionar `public/termos/*` como rotas publicas estaticas.
  <!-- glpi: plan_start="2026-05-14 09:10:00" plan_end="2026-05-14 09:25:00" real_start="2026-05-14 09:10:00" real_end="2026-05-14 09:25:00" temporal_source="correlated" -->
- [x] Fase 4.2: Ajustar `docker/frontend/nginx.conf` para nao exigir login em politicas/termos.
  <!-- glpi: plan_start="2026-05-14 09:25:00" plan_end="2026-05-14 09:30:00" real_start="2026-05-14 09:25:00" real_end="2026-05-14 09:30:00" temporal_source="interpolated" -->
- [x] Fase 4.3: Inserir links de politicas/termos na pagina de login e telas publicas.
  <!-- glpi: plan_start="2026-05-14 09:30:00" plan_end="2026-05-14 09:35:00" real_start="2026-05-14 09:30:00" real_end="2026-05-14 09:35:00" temporal_source="interpolated" -->
- [x] Fase 5.1: Aplicar rate-limit em login/signup e revisar validacoes de DTO.
  <!-- glpi: plan_start="2026-05-14 09:35:00" plan_end="2026-05-14 09:50:00" real_start="2026-05-14 09:35:00" real_end="2026-05-14 09:50:00" temporal_source="correlated" -->
- [x] Fase 5.2: Endurecer CORS/cookies de sessao e headers de seguranca no Nginx.
  <!-- glpi: plan_start="2026-05-14 09:50:00" plan_end="2026-05-14 09:55:00" real_start="2026-05-14 09:50:00" real_end="2026-05-14 09:55:00" temporal_source="interpolated" -->
- [x] Fase 6.1: Validar fluxos E2E (signup pendente -> aprovacao master -> login -> acesso por role).
  <!-- glpi: plan_start="2026-05-14 09:55:00" plan_end="2026-05-14 10:10:00" real_start="2026-05-14 09:55:00" real_end="2026-05-14 10:10:00" temporal_source="correlated" -->
- [x] Fase 6.2: Validar regressao de rotas publicas sem autenticacao.
  <!-- glpi: plan_start="2026-05-14 10:10:00" plan_end="2026-05-15 10:02:30" real_start="2026-05-14 10:10:00" real_end="2026-05-15 10:02:30" temporal_source="interpolated" -->
- [x] Fase 6.3: Atualizar documentacao frontend e registro tecnico final de execucao.
  <!-- glpi: plan_start="2026-05-15 10:02:30" plan_end="2026-05-16 09:55:00" real_start="2026-05-15 10:02:30" real_end="2026-05-16 09:55:00" temporal_source="interpolated" -->
- [x] Fase 6.4: Bump de versao semantica (semver) nos `package.json` de `apps/backend`, `apps/web` e `apps/mobile`. O versionamento dos modulos e feito apenas aqui, ao final de todas as 6 fases.
  <!-- glpi: plan_start="2026-05-16 09:55:00" plan_end="2026-05-16 10:10:00" real_start="2026-05-16 09:55:00" real_end="2026-05-16 10:10:00" temporal_source="correlated" -->
- [x] Go-live: Build de producao + checklist de rollback.
  <!-- glpi: plan_start="2026-05-16 10:10:00" plan_end="2026-05-16 10:25:00" real_start="2026-05-16 10:10:00" real_end="2026-05-16 10:25:00" temporal_source="correlated" -->

**Registro de Execucao**
- 2026-05-12: Fase 0.1 concluida com definicao formal de modelagem de autorizacao e regras de aprovacao no documento `DECISAO_2026-05-12_FASE_0_1_MODELAGEM_AUTORIZACAO_ADMIN_MASTER.md`.
- 2026-05-12: Fase 0.2 e 0.3 concluidas com formalizacao de estados de conta (`PENDING`, `ACTIVE`, `REJECTED`), transicoes permitidas e politica de sessao web no documento `DECISAO_2026-05-12_FASE_0_2_0_3_ESTADOS_CONTA_E_SESSAO_WEB.md`.
- 2026-05-12: Fase 1 concluida com base SPA em `apps/web` (Vite + React/TS), rotas principais (`/login`, `/signup`, `/admin/*`, `/politicas/*`, `/termos/*`) e guardas de autenticacao/role com tratamento inicial de 401/403.
- 2026-05-12: Fase 2 concluida com `SignIn` tratando estados pendente/rejeitada, `SignUp` publico criando conta `PENDING` e ciclo de sessao integrado com `/auth/me`, `/auth/refresh` e `/auth/logout`.
- 2026-05-12: Fase 3 concluida com endpoint `GET /users/pending`, endpoint `PATCH /users/:id/status` restrito a `ADMIN_MASTER`, auditoria via `AuditService` e pagina de aprovacao `PendingUsersPage` com botoes Aprovar/Rejeitar visiveis apenas para `ADMIN_MASTER`.
- 2026-05-12: Fase 4 concluida. Arquivos `public/politicas/*` e `public/termos/*` ja existiam; nginx sem restricao de auth (try_files + SPA rotas publicas); links de politicas e termos adicionados ao rodape de `LoginPage` e `SignupPage`.
- 2026-05-12: Fase 5 concluida com `@nestjs/throttler` global no backend, limites especificos em `/auth/login` e `/auth/register`, CORS por allowlist (env `CORS_ORIGINS`, fallback local), e headers/cookie hardening no `docker/frontend/nginx.conf`.
- 2026-05-12: Fase 6 concluida com E2E API/SPA em ambiente docker (`signup pendente -> bloqueio login 401 -> aprovacao ADMIN_MASTER -> login 201 -> bloqueio 403 em rota admin para USER -> promocao para ADMIN -> acesso 200`), regressao de rotas publicas (`/politicas`, `/termos`, `/politicas/privacidade/`) e bump final de versao nos modulos (`@bot-pan/backend` `0.2.0`, `@bot-pan/web` `0.2.0`, `mobile` `1.1.0`).
- 2026-05-12: Go-live checklist executado com sucesso: `git push origin main` concluido; build de producao validado em backend e web; smoke operacional validado via proxy (`/api/health` 200, `/politicas/` 200, `/termos/` 200, `/api/auth/login` 201). Rollback checklist definido: (1) `git revert <commit>` do ultimo release, (2) `docker compose up -d --build backend frontend`, (3) validacao rapida de `/api/health` e rotas publicas.
- 2026-05-13: Nova rodada de integracao mobile aplicada: `SignUp` reabilitado no app, bootstrap passou a validar `/auth/me` antes de entrar, identificador do device agora usa Android ID/IDFV com fallback, listagem de devices passou a exibir apenas ativos e logout explicitamente limpa o token de auto-login do dispositivo.

**Checklist Diario de Progresso**
- [ ] Definir objetivo do dia (1 frase)
  <!-- glpi: plan_start="2026-05-16 10:25:00" plan_end="2026-05-16 15:21:39" real_start="2026-05-16 10:25:00" real_end="2026-05-16 15:21:39" temporal_source="interpolated" -->
- [ ] Executar no maximo 2 itens da fase atual
  <!-- glpi: plan_start="2026-05-16 15:21:39" plan_end="2026-05-16 20:18:18" real_start="2026-05-16 15:21:39" real_end="2026-05-16 20:18:18" temporal_source="interpolated" -->
- [ ] Rodar validacao tecnica dos itens concluidos
  <!-- glpi: plan_start="2026-05-16 20:18:18" plan_end="2026-05-17 01:14:57" real_start="2026-05-16 20:18:18" real_end="2026-05-17 01:14:57" temporal_source="interpolated" -->
- [ ] Atualizar status (feito/em andamento/bloqueado)
  <!-- glpi: plan_start="2026-05-17 01:14:57" plan_end="2026-05-17 06:11:36" real_start="2026-05-17 01:14:57" real_end="2026-05-17 06:11:36" temporal_source="interpolated" -->
- [ ] Registrar proximo item unico para o dia seguinte
  <!-- glpi: plan_start="2026-05-17 06:11:36" plan_end="2026-05-17 11:08:15" real_start="2026-05-17 06:11:36" real_end="2026-05-17 11:08:15" temporal_source="interpolated" -->

**Encerramento da Sessao (2026-05-11)**
- Resultado objetivo: plano de execucao consolidado para refatoracao do frontend profissional com autenticacao, aprovacao por `ADMIN_MASTER` e rotas publicas de politicas/termos.
- Estado atual do plano/checklist: descoberta e desenho concluidos; execucao ainda nao iniciada.
- Proximo item do plano: Fase 0.1 (confirmar modelagem de autorizacao com `ADMIN_MASTER` e estados de conta).
- Observacao para retomada amanha: iniciar pela definicao de contrato backend (role + status + endpoints de aprovacao), pois isso destrava frontend e guardas.