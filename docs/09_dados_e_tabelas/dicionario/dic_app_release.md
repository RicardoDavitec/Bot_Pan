---
id: DIC-001
tipo: dicionario_dados
titulo: "Dicionario de dados – AppRelease"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# AppRelease

## Finalidade
Tabela Prisma `AppRelease` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| platform | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| variant | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| artifact_kind | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| format | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| store_target | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| version | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| build_number | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| file_name | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| storage_key | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| file_size | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| sha256 | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| release_notes | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| store_upload_status | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| audience_roles | UserRole[] | sim | — | Vazio = todos os perfis. | A DEFINIR | schema.prisma |
| audience_contacts | Boolean | não | — | Libera também para usuários com contact = true. | A DEFINIR | schema.prisma |
| published | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| published_at | DateTime? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| uploaded_by_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| source | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| uploadedBy → User? | A DEFINIR | ver `@relation` no schema |
| downloads → AppReleaseDownload[] | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
