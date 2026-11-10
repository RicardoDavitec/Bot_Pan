---
id: DIC-026
tipo: dicionario_dados
titulo: "Dicionario de dados – ServiceClient"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# ServiceClient

## Finalidade
Tabela Prisma `ServiceClient` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| client_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| secret_hash | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| scopes | String[] | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| active | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| — | — | — |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
