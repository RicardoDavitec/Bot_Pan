---
id: ADR-001
tipo: adr
titulo: "Monorepo com tres aplicacoes"
codigo: F1.S90.P2
status: aprovado
versao: 1.0.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---
# ADR – Monorepo com tres aplicacoes

## Contexto

O produto exige app do titular, painel do operador e API compartilhada, com documentação por camadas e observabilidade (Swagger, health, logs, request ID).

## Decisão

Adotar monorepo com backend, web e mobile (Decisões 3–5 em `docs/DECISOES.md`), mantendo documentação extensa por camadas.

## Alternativas consideradas

| Alternativa | Vantagens | Desvantagens |
|---|---|---|
| Repositórios separados | Isolamento de release | Duplicação de contratos e docs |
| Só PWA sem APK | Menos lojas | Limites iOS/OEM de background |
| Backend acoplado ao SAMU | Menos rede | Viola RN-BP-01 / isolamento |

## Consequências

- Deploy e versionamento coordenados no monorepo
- Skills `build-*` / `deploy-*` específicas do produto preservadas no upgrade do kit
- Fonte arquitetural viva em `ARQUITETURA.md`
