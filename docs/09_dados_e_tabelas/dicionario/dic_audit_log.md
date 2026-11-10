---
id: DIC-004
tipo: dicionario_dados
titulo: "Dicionario de dados – AuditLog"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# AuditLog

## Finalidade
Tabela Prisma `AuditLog` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| action | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| entity_type | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| entity_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| metadata | Json? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| ip | String? | sim | — | S3.P5 (SUG-024): origem da requisicao (null em workers). | A DEFINIR | schema.prisma |
| user_agent | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| request_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| user → User | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
