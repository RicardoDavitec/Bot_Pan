---
id: DIC-003
tipo: dicionario_dados
titulo: "Dicionario de dados – AppSetting"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# AppSetting

## Finalidade
S4.P10: configuracoes do painel no banco (uma linha por chave; sobrevive a rebuild).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| key | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| value | Json | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |
| updated_by_id | String? | sim | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| — | — | — |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
