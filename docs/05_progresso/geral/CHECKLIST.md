# Checklist de direcionamento e acompanhamento

> **Histórico (ciclo de 6 semanas, abril–maio/2026).** O **83,8%** abaixo **não** é o progresso atual. Fonte vigente: [`../planos_ativos/README.md`](../planos_ativos/README.md).

## Status executivo

| Fase | Concluídos | Total | Progresso |
|------|------------|-------|-----------|
| Antes de iniciar | 6 | 6 | 100% |
| Semana 1 | 5 | 5 | 100% |
| Semana 2 | 8 | 8 | 100% |
| Semana 3 | 4 | 4 | 100% |
| Semana 4 | 4 | 4 | 100% |
| Semana 5 | 5 | 5 | 100% |
| Semana 6 | 2 | 5 | 40% |
| Encerramento | 0 | 4 | 0% |

**Progresso geral:** 31 de 37 itens concluídos — **83,8%**

> Observação: a Semana 5 contabiliza o marco de prototipação e integração inicial das interfaces com o backend validado. O detalhamento funcional da evolução das telas permanece registrado em [CHECKLIST_DIA_A_DIA.md](CHECKLIST_DIA_A_DIA.md).

## Antes de iniciar
- [x] Confirmar escopo do projeto
- [x] Confirmar que a base técnica será inspirada em BotPanLea
- [x] Confirmar que a documentação seguirá o padrão de simp_bot_pan
- [x] Confirmar prazo máximo de 6 semanas
- [x] Confirmar regime de 8 horas por dia
- [x] Confirmar elasticidade máxima de 10%

## Semana 1
- [x] Criar README inicial
- [x] Criar índice documental
- [x] Criar monorepo
- [x] Criar scripts raiz
- [x] Criar `.env.example`

## Semana 2
- [x] Criar backbone backend
- [x] Criar `main.ts` com segurança e logs
- [x] Criar health check
- [x] Criar Swagger
- [x] Criar filtro global de exceções e resposta segura de erro
- [x] Revisar segurança do backend
- [x] Validar boot inicial

## Semana 3
- [x] Implementar autenticação
- [x] Implementar usuários
- [x] Implementar contatos
- [x] Implementar device tokens

## Semana 4
- [x] Implementar panic events
- [x] Implementar notificações
- [x] Implementar auditoria básica
- [x] Validar banco e integrações

## Semana 5
- [x] Iniciar web administrativo
- [x] Iniciar app mobile
- [x] Integrar backend com interfaces
- [x] Validar fluxo principal ponta a ponta
- [x] Migrar Docker para servidor remoto 172.21.31.167

## Semana 6
- [x] Rodar testes unitários
- [x] Rodar testes e2e
- [ ] Consolidar Docker e deploy
- [ ] Fechar documentação final
- [x] Revisar checklist de produção

## Semana 6
- [x] Rodar testes unitários
- [x] Rodar testes e2e
- [x] Consolidar Docker e deploy
- [ ] Fechar documentação final
- [x] Revisar checklist de produção

## Observações recentes
- [x] Pipeline CI inicial adicionado (`.github/workflows/ci-deploy.yml`) — build/push/deploy
- [x] Script de deploy remoto adicionado (`scripts/deploy.sh`)
- [x] `Dockerfile.backend` otimizado (prune de dev-deps + healthcheck)
- [x] Topologia oficial atualizada: backend `3690`, frontend `3691`, domínio API em `api-panico.franca.sp.gov.br`
- [x] Checklist operacional de execução criado em `docs/05-gestao-projeto/infra/CHECKLIST_EXECUCAO_REALINHAMENTO_3690_3691_2026-04-23.md`

## Encerramento
- [ ] Confirmar que o primeiro release está rastreável
- [ ] Confirmar que a documentação responde às dúvidas principais
- [ ] Confirmar que o projeto está pronto para evolução controlada
