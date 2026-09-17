---
name: importe
description: >-
  Fetch e pull seguro (ff-only) via origin. Se existir github, fetch nos dois
  e avisar se divergirem. Nao commit, nao push. Use em importe, pull.
argument-hint: "Opcional: branch remoto."
---

# Skill: importe

Puxa commits para o local. **Nao** merge automatico neste skill.

## Fluxo

1. Branch atual, `git remote -v`, `git status -sb`.
2. `git fetch origin`; se houver `github`, `git fetch github`.
3. `git log HEAD..origin/$BR --oneline`. Zero commits → local ja atualizado vs origin.
4. Se `github` existir e divergir de `origin`: **avisar** (nao puxar github neste skill).
5. Working tree suja: uma pergunta stash **ou** abortar para commit/`exporte`. Nunca descartar.
6. `git pull --ff-only origin "$BR"`. Se falhar: seguir `sincronize`.
7. Apos pull, se local ficou ahead de `github`: dizer para `sincronize`/`exporte` (este skill so puxa).

Nunca `--force`, `reset --hard`, `rebase -i`.
