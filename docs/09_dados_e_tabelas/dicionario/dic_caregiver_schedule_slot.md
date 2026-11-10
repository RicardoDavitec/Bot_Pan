---
id: DIC-009
tipo: dicionario_dados
titulo: "Dicionario de dados – CaregiverScheduleSlot"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# CaregiverScheduleSlot

## Finalidade
Tabela Prisma `CaregiverScheduleSlot` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| caregiver_profile_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| health_user_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| day_of_week | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| period | CaregiverWorkPeriod | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| start_minutes | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| end_minutes | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| is_overnight | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| caregiverProfile → CaregiverProfile | A DEFINIR | ver `@relation` no schema |
| healthUser → User? | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
