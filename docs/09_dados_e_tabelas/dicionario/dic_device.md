---
id: DIC-012
tipo: dicionario_dados
titulo: "Dicionario de dados – Device"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# Device

## Finalidade
Tabela Prisma `Device` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| device_identifier | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| platform | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| app_version | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| device_name | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| active | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| audio_permission_status | String? | sim | — | A DEFINIR (sem /// no schema) | sim (candidato) | schema.prisma |
| location_permission_status | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| camouflage_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| panic_mode_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| health_mode_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| health_risk_profile | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| last_seen_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| last_config_sync_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| signin_token_hash | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| signin_token_expires_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| user → User | A DEFINIR | ver `@relation` no schema |
| deviceTokens → DeviceToken[] | A DEFINIR | ver `@relation` no schema |
| panicEvents → PanicEvent[] | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
