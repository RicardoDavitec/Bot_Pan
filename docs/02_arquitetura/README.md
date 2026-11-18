# 01 — Arquitetura

## Objetivo
Concentrar a visão técnica e os critérios estruturais do projeto.

## Documentos base
- [Arquitetura geral](ARQUITETURA.md) (atualizada em 15/10/2026, S4.P2)
- [Canal de SMS pelo chip Algar](arq_002_canal_sms_chip_algar.md) (ARQ-002)
- [Níveis de abrangência / capabilities](arq_003_niveis_abrangencia_capabilities.md) (ARQ-003) · [ADR-003](adr/adr_003_niveis_abrangencia_capabilities.md)
- [Estrutura do projeto](../ESTRUTURA_PROJETO.md)
- [Backend — Modo cuidador (regras de negócio)](backend/MODO_CUIDADOR_REGRAS_NEGOCIO.md)
- [Glifos UI (Unicode / Lucide / Ionicons)](UI_GLYPHS.md)

## Conteúdo esperado
- arquitetura do monorepo
- backend
- web
- mobile
- segurança
- observabilidade

## Estado atual por camada

| Camada | Situação atual | Referência principal |
| --- | --- | --- |
| Backend | consolidado, com módulos e health check integrados | [Arquitetura geral](ARQUITETURA.md) |
| Web | em construção, com foco no painel administrativo | [Estrutura do projeto](../ESTRUTURA_PROJETO.md) |
| Mobile | em construção, priorizando o fluxo de emergência | [Arquitetura geral](ARQUITETURA.md) |
| Segurança | validada na base, com CORS, validação e tratamento de erros | [Arquitetura geral](ARQUITETURA.md) |
| Observabilidade | em consolidação, com health, logs e rastreabilidade | [Arquitetura geral](ARQUITETURA.md) |
| Infraestrutura | em validação, com proxy, DNS e deploy em curso | [Infraestrutura e migração](../05-gestao-projeto/infra/README.md) |

## Leitura rápida da integração
- o backend funciona como núcleo de integração entre web e mobile
- Prisma centraliza a persistência dos módulos operacionais
- audit e notifications dependem da trilha de dados e rastreabilidade
- a camada de infraestrutura controla a exposição pública e o caminho de entrada

## Próximos pontos de validação
- revisar observabilidade final
- fechar documentação por camada
- consolidar quick start e troubleshooting
