# Precondicoes para arquivar linhas antigas (18/11/2026)

> Gate **antes** de `git mv` para `legados/`. Enquanto este documento nao estiver com **Gate = ABERTO**, nao arquivar L2/L3/L4/L5/L7/L10.

## Riscos sanados

| Risco | Mitigacao | Status |
|-------|-----------|--------|
| Lacunas SAMU/OEM somem ao arquivar | Permanecem em `pendencias/`: **PEND-20260923-002** (mural), **PEND-20261015-002** (Xiaomi). Nota de sobrevivencia no checklist. | OK |
| S44 flags/rollback nunca escrito | Extraido para **PEND-20261118-002** + anexo `F2_S44_*` (viaja com L3 ou fica referenciado). | OK |
| L9 S110 limbo (cuidador PWA) | Corte explicito do MVP PWA; **PEND-20261118-003**; F4.S1 deixa de depender de S110. | OK |
| S65 feature nova marcada como "executada" | **Nao** fechar como feito; **PEND-20261118-001** + anexo `F2_S65_*`. | OK |
| UAT sem retorno perde rastreio | Inventario em `INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md` + **PEND-20261118-004** (criar plano de teste geral). | OK |

## Gate

- **Gate:** `ABERTO` — ordem PO 18/11/2026 09:13.
- **Arquivo:** **CONCLUIDO** 18/11/2026 — L2/L3/L4/L5/L7/L10 em `legados/` (+ anexos). Ativos: L1, L6, L8, L9, L11.

## Escopo do arquivo (quando Gate ABERTO)

| Linha | Acao |
|------:|------|
| 2, 7, 10 | `git mv` plano+anexos → `legados/` (ja `[x]`) |
| 3 | Encerrar UAT por decisao PO; S44→PEND; `git mv` |
| 4 | Encerrar S54 por decisao PO; residuos ja em PEND; `git mv` |
| 5 | Encerrar nucleo; S65→PEND; S67.P1→inventario UAT; `git mv` |
| 6 OEM | **Nao** arquivar nesta onda (implementacao aberta); Xiaomi = PEND-20261015-002 |
| 8 Demo estendida | **Nao** arquivar (nao iniciada); roteiro entra no inventario UAT / N2 |
| 9 PWA | **Nao** arquivar agora; S110 cortado; homolog F4.S1 segue ou vai ao plano de teste |
| 1, 11 | Permanecem ativos |

## Refs

- Estrategia discutida na sessao 18/11/2026
- `docs/05_progresso/pendencias/CHECKLIST_PENDENCIAS.md`
- `docs/05_progresso/geral/INVENTARIO_UAT_PARA_PLANO_TESTE_GERAL_2026-11-18.md`
