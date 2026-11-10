---
id: GUI-102
tipo: guia
titulo: "09 Dados e tabelas — Bot_Pan"
status: rascunho
versao: 0.2.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---

# 09 — Dados e tabelas

Documentação do banco alinhada ao Prisma (`apps/backend/prisma/schema.prisma`) e ao G11.

## Conteúdo

| Pasta / arquivo | Uso |
|---|---|
| [er/er_gerado.md](er/er_gerado.md) | ER + texto gerado por `prisma-markdown` |
| [er/er_*.md](er/) | ER Mermaid por módulo (identidade, contatos, estações, eventos, releases) |
| [er/cobertura_documentacao.md](er/cobertura_documentacao.md) | Métrica $$C_{doc}$$ e dívida |
| [er/sugestoes_comentarios_schema.md](er/sugestoes_comentarios_schema.md) | `///` sugeridos (não aplicados) |
| [dicionario/dic_*.md](dicionario/) | Um dicionário por model Prisma |
| [enums/catalogo_enums.md](enums/catalogo_enums.md) | Valores dos enums |
| [lgpd/lgp_001_inventario_vitaguard.md](lgpd/lgp_001_inventario_vitaguard.md) | Inventário LGPD (minuta RIPD) |
| [linhagem/lin_001_bot_pan_samu_sigs.md](linhagem/lin_001_bot_pan_samu_sigs.md) | Integrações de dados |

## Como regenerar

```bash
./scripts/docs/gerar_dados_prisma.sh apps/backend/prisma/schema.prisma
# depois: skill doc-dados-schema (revisar dic_*, cobertura, ///)
```

## Contagens (F1.S91)

- **35** models, **15** enums (conferido no schema)
- Cobertura de `///`: ver relatório de cobertura (ainda baixa — meta ≥ 95% na F2)
