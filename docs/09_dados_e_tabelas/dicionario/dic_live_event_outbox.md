---
id: DIC-015
tipo: dicionario_dados
titulo: "Dicionario de dados – LiveEventOutbox"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# LiveEventOutbox

## Finalidade
S2.P7 (SUG-009): barramento SSE entre replicas (outbox); `id` e o Last-Event-ID.

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| id | BigInt | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| origin | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| payload | Json | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| created_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| — | — | — |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
