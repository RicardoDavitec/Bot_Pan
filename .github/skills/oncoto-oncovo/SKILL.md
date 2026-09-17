---
name: oncoto-oncovo
description: >-
  Situacao do plano do repositorio em foco (onde estou / onde vou / proximo
  passo). Use no inicio de sessao, apos milestone ou antes de deploy.
---

# Skill: oncoto-oncovo

Quatro blocos, nesta ordem.

## 1. Onde estou

- Fase atual do plano vigente: `docs/05_progresso/planos_ativos/` (indice `README.md`). Arquivo em `legados/`.
- Branch e sync (`git status -sb`; se houver `github`, mencionar os dois).
- Ambiente (local / intranet / URL do `AGENTS.md` ou `FLUXO_BRANCHES_AMBIENTES.md` **deste** repo).
- Ultimo checkpoint validado.

## 2. Onde vou

- Proximo item `[ ]` ou `[~]` do vigente.
- Dependencias bloqueantes.

## 3. Estado do checklist

Tabela: item | status | criterio. Marcar so com evidencia (codigo + teste).

## 4. Acao imediata

Um proximo passo. Maximo 2 extras alinhados ao plano.

## Fontes

1. `docs/05_progresso/planos_ativos/README.md` + arquivos listados
2. `docs/05_progresso/geral/FLUXO_BRANCHES_AMBIENTES.md` se existir
3. `git log -5 --oneline` e `git status -sb`

Nao copiar URL/porta do outro produto (SAMU 3700 vs Bot_Pan). Ler `AGENTS.md` do git root.
