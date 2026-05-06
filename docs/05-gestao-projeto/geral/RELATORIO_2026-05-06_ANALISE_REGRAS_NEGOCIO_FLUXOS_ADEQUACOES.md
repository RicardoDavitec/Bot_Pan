# Relatorio de analise de regras de negocio e fluxo funcional

## Sumario executivo
Esta analise confronta o escopo esperado da plataforma de emergencia em saude com o comportamento implementado no backend, mobile e web.

Conclusao principal:
- O backend tem boa base tecnica modular e cobre o fluxo central de autenticacao, contatos, eventos e notificacoes.
- Existem inconsistencias criticas de contrato entre mobile e backend que podem quebrar fluxos essenciais (cadastro e contatos).
- A camada web administrativa ainda nao atende o papel esperado no produto.
- Faltam regras de autorizacao por perfil para proteger funcoes administrativas e evitar escalacao de privilegio.

## Escopo esperado x estado atual
Referencias de escopo e direcao:
- `docs/05-gestao-projeto/geral/ESCOPO_CONSOLIDADO_PLATAFORMA_EMERGENCIA_SAUDE.md`
- `docs/05-gestao-projeto/geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md`
- `README.md`

Estado implementado:
- Backend com modulos de auth, users, contacts, panic-events, notifications, audit e devices.
- Mobile com fluxo de login, disparo de panico, historico/recebidos, contatos e perfil.
- Web sem implementacao funcional (apenas placeholder de desenvolvimento).

## Achados criticos (prioridade alta)

### 1) Quebra de contrato no cadastro mobile x backend
Impacto:
- Quando o cadastro for habilitado no app, o fluxo tende a falhar por validacao de payload nao reconhecido.
- Risco direto de indisponibilidade da jornada de onboarding.

Evidencias:
- Backend rejeita campos nao previstos por DTO: `apps/backend/src/main.ts:32`, `apps/backend/src/main.ts:33`.
- DTO de registro aceita apenas campos basicos e senha minima de 8: `apps/backend/src/auth/dto/register.dto.ts:31`.
- Mobile envia campos adicionais (`supportOnly`, `contactCpfs`, endereco) e valida senha minima de 6: `apps/mobile/app/register.tsx:133`, `apps/mobile/app/register.tsx:150`, `apps/mobile/app/register.tsx:155`, `apps/mobile/app/register.tsx:156`, `apps/mobile/app/register.tsx:281`.

Adequacao recomendada:
- Unificar contrato de `POST /auth/register` com uma versao canonica.
- Opcoes:
1. Expandir `RegisterDto` para refletir o formulario mobile.
2. Simplificar o mobile para enviar apenas o que o backend aceita hoje.
- Padronizar senha minima em um unico valor (8 recomendado).
- Publicar contrato versionado no doc de API e testes de integracao de cadastro.

### 2) Fluxo de contatos inconsistente e rota inexistente
Impacto:
- Tela de adicionar contato no mobile depende de endpoint inexistente e payload parcialmente incompativel.
- Alto risco de falha na principal regra de negocio (rede de contatos de emergencia).

Evidencias:
- Mobile chama `GET /contacts/lookup-by-cpf/:cpf`: `apps/mobile/lib/api.ts:254`, `apps/mobile/lib/api.ts:255`.
- Backend nao possui essa rota no controller de contatos: `apps/backend/src/contacts/contacts.controller.ts:37`, `apps/backend/src/contacts/contacts.controller.ts:44`.
- DTO backend exige `phone` e `email` obrigatorios para criar contato: `apps/backend/src/contacts/dto/create-contact.dto.ts:21`, `apps/backend/src/contacts/dto/create-contact.dto.ts:25`.
- Mobile permite criar com apenas CPF e nome: `apps/mobile/lib/api.ts:256`.

Adequacao recomendada:
- Definir e implementar oficialmente um dos fluxos:
1. Fluxo guiado por CPF (com lookup) e autopreenchimento server-side.
2. Fluxo completo com nome, telefone e email obrigatorios no app.
- Se mantiver lookup:
1. Criar endpoint `GET /contacts/lookup-by-cpf/:cpf` com resposta minima (`exists`, `name`).
2. Validar privacidade de dados retornados (nao expor CPF/email desnecessariamente).
- Alinhar DTO e formulario mobile para o mesmo nivel de obrigatoriedade.

### 3) Lacuna de autorizacao (risco de seguranca e governanca)
Impacto:
- Usuario autenticado pode acessar operacoes sensiveis de usuarios sem restricao por papel.
- Possibilidade de leitura ampla de usuarios e alteracao indevida de atributos sensiveis.

Evidencias:
- Rotas de `users` protegidas apenas por JWT, sem controle de role: `apps/backend/src/users/users.controller.ts:23`, `apps/backend/src/users/users.controller.ts:36`, `apps/backend/src/users/users.controller.ts:51`, `apps/backend/src/users/users.controller.ts:59`.
- `PATCH /auth/me` repassa body livre para `usersService.update`: `apps/backend/src/auth/auth.controller.ts:119`, `apps/backend/src/auth/auth.controller.ts:124`, `apps/backend/src/auth/auth.controller.ts:125`.
- DTO de update aceita campos de privilegio (`role`, `active`, `supportOnly`, `registrationSource`): `apps/backend/src/users/dto/update-user.dto.ts:32`, `apps/backend/src/users/dto/update-user.dto.ts:36`, `apps/backend/src/users/dto/update-user.dto.ts:40`, `apps/backend/src/users/dto/update-user.dto.ts:48`.

Adequacao recomendada:
- Separar DTOs por contexto:
1. `UpdateOwnProfileDto` (somente campos pessoais permitidos).
2. `AdminUpdateUserDto` (campos administrativos).
- Aplicar autorizacao por papel nas rotas de `users` (ex.: `ADMIN`).
- Impedir alteracao de `role/active/supportOnly/registrationSource` via `PATCH /auth/me`.
- Criar testes de autorizacao e de nao escalacao de privilegio.

## Achados importantes (prioridade media)

### 4) Web administrativo ainda nao atende escopo esperado
Impacto:
- Produto fica sem camada operacional central prometida para acompanhamento e auditoria.

Evidencias:
- Objetivo do repositorio cita painel web administrativo: `README.md:16`.
- App web esta em placeholder: `apps/web/package.json:6`.

Adequacao recomendada:
- Criar backlog minimo do web para MVP operacional:
1. Login e sessao.
2. Lista/detalhe de eventos abertos.
3. Encerramento de evento.
4. Visualizacao de status de entrega/leitura por contato.
5. Auditoria basica.

### 5) Regras de modos (PANIC/HEALTH) parcialmente implementadas
Impacto:
- Escopo de plataforma assistencial fica reduzido ao acionamento de panico na pratica.

Evidencias:
- Escopo propoe modos e prioridade por perfil: `docs/05-gestao-projeto/geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md:118`, `docs/05-gestao-projeto/geral/PROPOSTA_MODOS_PANICO_EMERGENCIA_MOBILE.md:127`.
- Backend suporta `eventType` e `triggerMode`: `apps/backend/src/panic-events/dto/create-panic-event.dto.ts:33`, `apps/backend/src/panic-events/dto/create-panic-event.dto.ts:44`.
- Service padrao cai em `PANIC`: `apps/backend/src/panic-events/panic-events.service.ts:48`.
- Mobile envia evento sem `eventType` explicito: `apps/mobile/lib/api.ts:275`, `apps/mobile/lib/api.ts:295`, `apps/mobile/app/(tabs)/index.tsx:188`.
- Backend possui sync de configuracoes de modo por device, mas nao ha uso correspondente no app: `apps/backend/src/devices/dto/sync-device.dto.ts:37`, `apps/backend/src/devices/dto/sync-device.dto.ts:45`.

Adequacao recomendada:
- Incluir `eventType` e `triggerMode` no payload mobile com base no modo ativo.
- Integrar app ao endpoint `/devices/sync` para persistir configuracoes de modo e permissoes.
- Definir regra de prioridade de modo por usuario (fonte unica de verdade) e refletir no bootstrap do app.

### 6) Flag de cadastro desligada e estrategia de entrada nao formalizada
Impacto:
- Inconsistencia entre expectativa de onboarding e comportamento real de producao.

Evidencia:
- Cadastro mobile desabilitado por feature flag: `apps/mobile/lib/feature-flags.ts:6`.

Adequacao recomendada:
- Formalizar politica de rollout:
1. Quando cadastro fica habilitado.
2. Em quais ambientes.
3. Quais pre-condicoes (contrato, testes, monitoramento) para liberar.

## Coerencia arquitetural e o que preservar
Pontos fortes que devem ser mantidos:
- Base backend modular com observabilidade e validacao forte.
- Modelo de dados com rastreabilidade de origem de cadastro (`registrationSource`).
- Fluxo de notificacao e leitura por contato ja estruturado.
- Mecanismo de auto-login por dispositivo bem alinhado ao objetivo de rapidez operacional.

## Plano recomendado de implementacao (90 dias)

### Fase 1 - Contencao de risco (1 a 2 semanas)
1. Corrigir contrato de cadastro (DTO + mobile + docs).
2. Corrigir fluxo de contatos (lookup + obrigatoriedade de campos).
3. Bloquear escalacao de privilegio em `PATCH /auth/me`.
4. Aplicar autorizacao por papel em rotas administrativas.

### Fase 2 - Coerencia funcional (2 a 4 semanas)
1. Publicar contrato API unico e atualizado.
2. Implementar modos PANIC/HEALTH ponta a ponta no mobile.
3. Integrar `/devices/sync` para persistencia de configuracoes operacionais.
4. Criar testes de contrato backend-mobile (happy path e erros de validacao).

### Fase 3 - Cobertura de escopo do produto (4 a 8 semanas)
1. Entregar MVP do web administrativo.
2. Fechar trilha de auditoria operacional no web.
3. Padronizar KPIs de resposta: envio, entrega, leitura e encerramento.
4. Revisar documentacao final de operacao.

## Criticos de aceitacao para considerar o sistema coerente
1. Cadastro mobile funciona de ponta a ponta sem divergencia de validacao.
2. Contatos podem ser cadastrados e notificados de forma previsivel.
3. Usuario comum nao consegue alterar privilegios nem acessar gestao administrativa.
4. Evento enviado no modo correto (PANIC/HEALTH) e refletido no historico.
5. Web permite operacao minima dos eventos e acompanhamento de status.

## Proximo item de plano recomendado
Executar primeiro a adequacao de contrato de cadastro e contatos, pois e o maior ponto de quebra funcional imediata e habilita os fluxos essenciais do sistema.
