---
id: DIC-020
tipo: dicionario_dados
titulo: "Dicionario de dados – PanicEventContactAttempt"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# PanicEventContactAttempt

## Finalidade
S4.P9: tentativa de contato do operador com um membro do grupo do titular.

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| panic_event_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| operator_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| target_user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| target_role | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| channel | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| outcome | ContactAttemptOutcome | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| note | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| panicEvent → PanicEvent | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
