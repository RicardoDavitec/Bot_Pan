# Candidato de release — 2026-04-09

## Sumário executivo
O Bot_Pan foi consolidado como candidato de release interno para validação em intranet/local. O backend está saudável, o compose está ativo, o painel web responde na porta 3791 e o fluxo principal de autenticação, usuários, contatos e auditoria foi validado no browser.

## Objetivo
Registrar o estado mínimo necessário para considerar o ciclo atual pronto para um release candidate interno, mantendo a publicação pública sob dependência da Infra.

## Critérios validados
- backend respondendo e saudável no compose
- banco PostgreSQL ativo e saudável
- frontend respondendo na porta 3791
- proxy ativo na porta 3790
- painel web com login, cadastro assistido, usuários, contatos e auditoria
- app mobile com login, cadastro, home e navegação básica
- documentação de quick start e troubleshooting concluídas
- checklist de produção fechado

## Evidências objetivas
- `docker compose ps` mostra backend, frontend, db e proxy ativos
- `docker compose config` válido
- `http://localhost:3791` serve a interface operacional atualizada
- smoke test local confirma login, usuários e contatos via API simulada
- as seções visíveis do painel foram confirmadas no browser

## Escopo do release candidate
Inclui:
- painel web operacional em intranet/local
- app mobile de prototipação com login e navegação básica
- backend com autenticação, usuários, contatos, device tokens, eventos, notificações e auditoria
- documentação de apoio atualizada

Não inclui:
- validação pública final em domínio externo
- corte definitivo de DNS/proxy
- fechamento do deploy público dependente da Infra

## Riscos ainda abertos
- domínio público ainda depende de estabilização da Infra
- deploy externo pode divergir do ambiente interno se houver alternância de proxy
- release candidate interno não substitui o corte público

## Próximos passos
1. Consolidar Docker e deploy.
2. Registrar as lições aprendidas.
3. Seguir para o corte público quando a Infra estabilizar DNS e proxy.

## Status
- Release candidate interno: pronto para referência de validação
- Release candidate público: aguardando Infra
