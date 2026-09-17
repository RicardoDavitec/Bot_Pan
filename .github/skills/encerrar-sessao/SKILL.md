---
name: encerrar-sessao
description: >-
  Encerra a sessao do dia: SESSAO_* em docs/05_progresso/geral, commit/push
  (sincronize se houver github) e anexo GLPI opcional. Use em encerrar sessao,
  finalizar o dia.
argument-hint: "Foco da sessao ou vazio."
---

# Skill: encerrar-sessao

## Fluxo

1. `git log --oneline --since="00:00" --format="%h %s"` no git root.
2. Criar `docs/05_progresso/geral/SESSAO_AAAA-MM-DD_<DESCRICAO_CURTA>.md` (sumario, commits, problemas, decisoes, proximas acoes). Nao inventar atividades.
3. Atualizar `docs/05_progresso/geral/README.md` se existir indice de sessoes.
4. Commit docs (skill `commit`).
5. Perguntar equalizar (`sincronize`) ou so push (`exporte`).
6. Anexo GLPI opcional: `glpi-document-attach` no Ticket. Se existir `glpi-md-to-pdf`, o upload vira PDF. Confirmar antes de `--apply`.
7. Perguntar backup; se sim, skill `backup`.

Nunca `--force`. Nao anexar `.env`/tokens.
