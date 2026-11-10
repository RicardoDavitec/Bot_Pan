---
id: REL-091
tipo: relatorio
titulo: "Cobertura de documentacao do schema Prisma"
codigo: F1.S91.P4
status: rascunho
versao: 0.1.0
data: 2026-11-10
autor: Ricardo
classificacao: interno
---

# Cobertura de documentação do schema

## Resumo
Schema: `apps/backend/prisma/schema.prisma`. Modelos: **35**. Enums: **15**.

## Resultado
- Elementos (modelos + campos escalares + enums + valores): **554**
- Com descrição `///`: **30**
- Cobertura $$C_{doc}$$ ≈ **5.4%** (meta G11: ≥ 95% ao fim da F2)

## Riscos residuais
- Muitos campos sem `///` (PII/base legal incompletos no schema).
- `status` / `eventType` / `role` em String em algumas tabelas (enum implícito).
- `locationTrail` JSON sem JSON Schema no dicionário.
- Diagrama único `er_gerado.md` é denso; usar ER por módulo.

## Dívida técnica (amostra)
- Campos String com papel de enum: `PanicEvent.status`, `PanicEvent.eventType`, `PanicEventParticipant.role`, vários `samuStatus`.
- JSON: `PanicEvent.locationTrail`.
- Completar `///` e `@pii` / `@base_legal` nos campos candidatos a dado pessoal (ver dic_*).
