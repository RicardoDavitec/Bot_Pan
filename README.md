# Bot_Pan

Repositório oficial: https://github.com/RicardoDavitec/Bot_Pan

Novo projeto unificado que combina a base produtiva do BotPanLea com a memória operacional do simp_bot_pan.

## Status do repositório
- Estrutura documental e operacional iniciada
- Skills e instruções do workspace configurados
- Checklist com status por fase disponível
- Fluxo de commit rígido e checklist operacional definidos

## Objetivo
Construir uma solução limpa, pronta para produção, com:
- backend seguro
- painel web administrativo
- app mobile de emergência
- deploy organizado
- documentação completa desde o primeiro dia

## Direção do projeto
- BotPanLea como referência técnica e de produção
- simp_bot_pan como referência documental e operacional
- reaproveitamento apenas do que foi validado

## Decisões adotadas
- Sim para monorepo com workspaces
- Sim para backend modular
- Sim para Swagger e health check
- Sim para logs, request ID e filtro global de exceções
- Sim para documentação extensa por camadas
- Sim para checklist de produção e acompanhamento

## Cronograma alvo
- Prazo máximo: 6 semanas
- Regime base: 8 horas diárias
- Elasticidade: até 10% de extensão esporádica, apenas para fechamento de dependências críticas

## Estrutura principal
- apps/backend
- apps/web
- apps/mobile
- docs/

## Documentos principais
- [Arquitetura](docs/ARQUITETURA.md)
- [Resumo executivo](docs/RESUMO_EXECUTIVO.md)
- [Estrutura do projeto](docs/ESTRUTURA_PROJETO.md)
- [Cronograma](docs/CRONOGRAMA.md)
- [Decisões](docs/DECISOES.md)
- [Checklist](docs/CHECKLIST.md)
- [Checklist dia a dia](docs/CHECKLIST_DIA_A_DIA.md)
- [Fluxo de commit e checklist operacional](docs/05-gestao-projeto/geral/FLUXO_COMMIT_CHECKLIST.md)

## Regra de execução
Tudo que estiver questionado na proposta deve seguir como "sim", exceto a previsão de tempo, que foi comprimida para no máximo 6 semanas.

## Elementos informativos canônicos
- [CHANGELOG.md](CHANGELOG.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [SECURITY.md](SECURITY.md)
- [LICENSE](LICENSE)
