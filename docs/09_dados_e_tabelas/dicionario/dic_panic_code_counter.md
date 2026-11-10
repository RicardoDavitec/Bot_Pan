---
id: DIC-016
tipo: dicionario_dados
titulo: "Dicionario de dados – PanicCodeCounter"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# PanicCodeCounter

## Finalidade
S1.P7 (SUG-030): sequencia atomica do publicCode por dia (AAMMDD, America/Sao_Paulo).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| prefix | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| seq | Int | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| — | — | — |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
