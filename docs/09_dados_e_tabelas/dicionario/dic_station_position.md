---
id: DIC-029
tipo: dicionario_dados
titulo: "Dicionario de dados – StationPosition"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# StationPosition

## Finalidade
Tabela Prisma `StationPosition` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| station_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| latitude | Float | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| longitude | Float | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| accuracy_m | Float? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| snap_source | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| road_path | Json? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| captured_at | DateTime | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| station → Station | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
