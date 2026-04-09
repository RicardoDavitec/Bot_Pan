# Arquitetura do Bot_Pan

## Princípio geral
O projeto deve seguir um monorepo com separação clara entre backend, web e mobile.

## Backend
- NestJS
- Prisma
- validação forte de DTOs
- Swagger
- health check
- logs e filtro global de exceções
- CORS por ambiente
- request ID para rastreabilidade

## Web
- painel administrativo
- dashboard
- gestão de usuários, contatos, eventos e notificações

## Mobile
- app de emergência
- tela principal de pânico
- contatos
- localização e áudio

## Segurança
- CORS controlado por ambiente
- rate limiting em endpoints críticos previsto para implementação
- tratamento seguro de erros
- DTOs validados com class-validator

## Observabilidade
- health check em `/health`
- Swagger em `/docs`
- request ID por requisição via middleware
- filtro global de exceções com resposta padronizada
- logs por requisição e rastreio de falhas e integrações

## Situação atual da observabilidade
- base principal já implementada no backend
- health e Swagger servem como ponto inicial de validação
- request ID e filtro de exceção já sustentam rastreabilidade básica
- próximo passo: consolidar logs estruturados e validar a leitura dos eventos em ambiente local e de deploy

## Referências de base
- BotPanLea como referência de produção
- simp_bot_pan como referência de documentação e operação
