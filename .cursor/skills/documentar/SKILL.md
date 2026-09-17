---
name: documentar
description: >-
  Atualiza planos e progresso em docs/ do repositorio em foco. Plano novo:
  documente-o-plano. Ao fechar Sn/Pm com codigo, use tambem commit (gate se
  planos_ativos/ existir).
---

# Skill: documentar

Atualizar documentos **existentes** (nao criar plano novo).

## Onde editar

1. **Se** existir `docs/05_progresso/planos_ativos/`: checklists da linha de producao (indice `README.md`). Encerrados em `legados/` — nao editar como fonte; mover para la ao encerrar.
2. **Senao:** planos em `docs/05_progresso/<modulo>/` (legado de layout).
3. Arquitetura / requisitos: `docs/02_arquitetura/` ou `docs/01_requisitos/` (e variantes com hifen do produto).
4. Sessao do dia: `docs/05_progresso/geral/SESSAO_*` — skill `encerrar-sessao`.

**Criar plano novo:** `documente-o-plano`.  
**Fechar item S/P com codigo:** skill `commit` (planos no mesmo commit).
