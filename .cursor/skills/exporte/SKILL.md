---
name: exporte
description: >-
  Commit (se preciso) e push do branch ativo. Com remote github, push nos dois
  (origin depois github). Use em exporte, push. Nao use para pull ou backup.
argument-hint: "Opcional: escopo ou mensagem."
---

# Skill: exporte

Publica o branch **atual**. Se existir remote `github`: espelho duplo (ver `REMOTOS_ESPELHO.md` no repo se houver).

## Fluxo

1. `git status -sb`, branch, `git remote -v`.
2. Tree limpa e nao ahead → "nada a exportar".
3. Alteracoes: `git diff --stat`; skill `commit` (gate S/P se `planos_ativos/` existir). Sem secrets.
4. `git fetch origin` e, se houver, `git fetch github`.
5. Behind ou espelhos divergentes → **parar** e seguir `sincronize` (nao push parcial).
6. Push:
   ```bash
   BR=$(git branch --show-current)
   git push origin "$BR"
   git remote get-url github >/dev/null 2>&1 && git push github "$BR"
   ```
   Nunca `--force`. Um remote falhou → export incompleto.

Relatorio: branch, SHA, ahead/behind por remote, push OK.
