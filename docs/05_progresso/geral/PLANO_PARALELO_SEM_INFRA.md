# Plano paralelo enquanto a Infra resolve o DNS/proxy

## Objetivo
Manter o projeto avançando com tarefas que não dependem do domínio público, do balanceamento externo ou do proxy em produção.

## Prioridade 1 — Qualidade e estabilidade do backend
- Rodar e estabilizar testes unitários.
- Criar ou completar testes e2e do backend.
- Revisar validações de DTOs e tratamento de erro.
- Revisar logs, correlação por request ID e mensagens de falha.
- Consolidar observabilidade local: health check, Swagger e erros previsíveis.

## Prioridade 2 — Contrato e integração
- Revisar o contrato da API e documentar endpoints principais.
- Confirmar payloads de login, usuários, contatos, pânico e notificações.
- Criar dados de exemplo e cenários de teste locais.
- Validar integração backend com banco e seed.

## Prioridade 3 — Frontend e mobile sem publicação externa
- Avançar a estrutura do painel web localmente.
- Desenhar layout base: login, dashboard, usuários, contatos, eventos e auditoria.
- Avançar o app mobile com telas base e navegação.
- Usar mocks ou URL local enquanto o DNS não estiver confiável.

## Prioridade 4 — Documentação e versionamento
- Atualizar resumo executivo após cada avanço.
- Registrar as decisões técnicas e os problemas encontrados.
- Consolidar changelog e lições aprendidas.
- Manter checklist diário e semanal sempre sincronizados.

## Prioridade 5 — Preparação para retomada do deploy
- Revisar compose local e variáveis de ambiente.
- Validar build de backend, frontend e mobile.
- Preparar checklist de corte para retomar o deploy assim que a Infra liberar.
- Deixar rollback e troubleshooting prontos.

## O que não depende da Infra
- Testes locais.
- Desenvolvimento de telas.
- Refinamento de documentação.
- Revisão de código.
- Seed, mocks e fixtures.
- Ajustes de estrutura de projeto.

## O que deve aguardar a Infra
- Publicação final em `panico.franca.sp.gov.br`.
- Validação de DNS autoritativo.
- Proxy reverso e TLS públicos.
- Teste externo do fluxo ponta a ponta.

## Sequência recomendada para os próximos dias
1. Fechar testes do backend.
2. Refinar contrato e documentação da API.
3. Evoluir web e mobile em ambiente local.
4. Atualizar documentação e checklist.
5. Retomar corte externo quando a Infra estabilizar o domínio.