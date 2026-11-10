---
id: DIC-024
tipo: dicionario_dados
titulo: "Dicionario de dados – PanicNotificationLog"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# PanicNotificationLog

## Finalidade
Tabela Prisma `PanicNotificationLog` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| panic_event_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| target_token | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| target_user_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| target_contact_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| platform | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| attempt_type | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| expo_ticket_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| receipt_status | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| receipt_details | Json? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| receipt_checked_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| success | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| error | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| panicEvent → PanicEvent | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
