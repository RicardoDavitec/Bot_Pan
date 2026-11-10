---
id: DIC-002
tipo: dicionario_dados
titulo: "Dicionario de dados – AppReleaseDownload"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# AppReleaseDownload

## Finalidade
Tabela Prisma `AppReleaseDownload` (finalidade A DEFINIR se sem /// no model).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | String | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| release_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| variant | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| version | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| build_number | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| channel | String | não | — | PORTAL | ADMIN | APP_UPDATE | A DEFINIR | schema.prisma |
| ip | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| user_agent | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| release → AppRelease | A DEFINIR | ver `@relation` no schema |
| user → User | A DEFINIR | ver `@relation` no schema |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
