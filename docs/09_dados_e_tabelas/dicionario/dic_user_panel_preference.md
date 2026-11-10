---
id: DIC-033
tipo: dicionario_dados
titulo: "Dicionario de dados – UserPanelPreference"
codigo: F1.S91.P3
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: restrito
---

# UserPanelPreference

## Finalidade
S4.P10: preferencias do painel por operador (antes so no navegador).

## Colunas
| Coluna | Tipo | Nulo? | Padrão | Descrição | Dado pessoal? | Fonte |
|---|---|---|---|---|---|---|
| user_id | String | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| alarm_sound_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| alarm_visual_enabled | Boolean | não | — | A DEFINIR (sem /// no schema) | A DEFINIR | schema.prisma |
| updated_at | DateTime | não | — | A DEFINIR (sem /// no schema) | não | schema.prisma |

## Relacionamentos
| Relação | Cardinalidade | Regra de exclusão |
|---|---|---|
| — | — | — |

## Índices e restrições
Ver `@@index` / `@@unique` / `CHECK` no schema e migrações SQL. Detalhe gerado: [er_gerado.md](../er/er_gerado.md).

## Regras de negócio relacionadas
RN-001 / RN-002 / RN-BP-* quando aplicável; completar por tabela.
