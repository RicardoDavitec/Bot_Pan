---
id: DIC-014
tipo: dicionario_dados
titulo: "Dicionario de dados – EmergencyContact"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# EmergencyContact

## Finalidade
Vínculo N:N titular (userId) ↔ usuário que o apoia (contactUserId). Dados pessoais vêm de contactUser.

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| contact_user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| status | ContactLinkStatus | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| display_name | String? | sim | — | Apelido dado pelo titular («Mãe», «Vizinho»). | A DEFINIR | schema.prisma |
| voice_alert_opt_in | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| invited_at | DateTime | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| accepted_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| ended_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| ended_by | ContactLinkEndedBy? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| end_reason | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| user → User | A DEFINIR | ver `@relation` no schema |
| contactUser → User | A DEFINIR | ver `@relation` no schema |
| invite → ContactInvite? | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
