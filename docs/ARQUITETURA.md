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
- health check
- logs por requisição
- request ID
- rastreio de falhas e integrações

## Referências de base
- BotPanLea como referência de produção
- simp_bot_pan como referência de documentação e operação
