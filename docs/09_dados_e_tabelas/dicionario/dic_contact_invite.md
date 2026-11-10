---
id: DIC-010
tipo: dicionario_dados
titulo: "Dicionario de dados – ContactInvite"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# ContactInvite

## Finalidade
Convite a quem ainda não tem conta (entrada manual do titular).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| owner_user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| name | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| phone | String | não | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| email | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| cpf | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| display_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| code | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| expires_at | DateTime | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| consumed_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| link_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| owner → User | A DEFINIR | ver `@relation` no schema |
| link → EmergencyContact? | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
