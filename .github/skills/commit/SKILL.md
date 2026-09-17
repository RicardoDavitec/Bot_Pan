---
name: commit
description: >-
  Commit gitmoji + conventional + timestamp PT-BR. Se existir
  docs/05_progresso/planos_ativos/, atualizar planos S/P no mesmo commit da
  entrega. Use ao commitar, fechar item Sn/Sn.Pm ou apos testes.
argument-hint: "Opcional: codigo S/P afetado e resumo curto."
---

# Skill: commit

Formato:

```text
<gitmoji> <tipo>(<escopo>): <descricao-sem-acentos>_DD-MM-AA_hh-mm
```

Escopos: `backend`, `web`, `mobile`, `docs`, `infra`, `db`.  
Fuso do timestamp: `America/Sao_Paulo`. Ver `AGENTS.md` e `docs/05_progresso/geral/FLUXO_COMMIT_CHECKLIST.md` se existir.

Nunca commitar `.env`, tokens, keystore, APK de `android/app/build/`.

## Gate S/P (se o layout existir)

**Se** `docs/05_progresso/planos_ativos/` existir: nao commitar codigo de entrega sem atualizar o(s) plano(s) quando a mudanca avanca ou conclui `Sn` / `Sn.Pm` (ou codigos equivalentes PR/PH/R/H/I do plano vigente).

| Situacao | Acao |
|----------|------|
| Implementou / testou um P | Marcar `[ ]`→`[~]` ou `[x]`, `%`, Real ini/fim, comentario `<!-- glpi: ... -->` |
| Concluiu todos os P de um S | Fechar o S pai |
| Hotfix sem item | Nota em "Concluido nesta sessao" **ou** abrir P no vigente; nao deixar orfao |
| So formatacao/typo | Pode omitir o gate; justificar no corpo do commit |

Onde: plano vigente em `planos_ativos/` (indice `README.md`). Legado em `legados/` — nao editar como fonte. Incluir os `.md` no **mesmo** `git add` do codigo.

Se o usuario pediu push/`exporte`/`sincronize`: apos commit, seguir o skill de sync do repo (dois remotes se `github` existir).

## Checklist pre-commit

- [ ] Planos atualizados **ou** layout `planos_ativos/` ausente **ou** excecao justificada
- [ ] Build/teste da app alterada (quando houver codigo)
- [ ] Sem secrets no stage
- [ ] Mensagem no padrao
- [ ] `git status` coerente apos o commit

## Relacao

`documentar` / `documente-o-plano` / `oncoto-oncovo` / `exporte` / `sincronize` / `encerrar-sessao` / `glpi-task-upsert`.
