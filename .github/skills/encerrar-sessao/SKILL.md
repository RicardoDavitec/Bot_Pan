---
name: encerrar-sessao
description: >-
  Encerra a sessao do dia: SESSAO_* em docs/05_progresso/geral, commit/push
  (sincronize se houver github) e anexo GLPI opcional. Use em encerrar sessao,
  finalizar o dia.
argument-hint: "Foco da sessao ou vazio."
description: "Use para encerrar sessao/finalizar dia/resumo do dia. Cria SESSAO_AAAA-MM-DD em docs/05_progresso/geral, conduz commit/push e ofereceionalmente anexa o documento ao Ticket GLPI."
argument-hint: "Foco da sessao (ex: build mobile, docs geral, deploy servidor) ou vazio para resumo automatico."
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
Fecha a sessao do dia com registro objetivo em `docs/05_progresso/geral/`.

## Modo eficiente (obrigatorio)

- Coletar apenas comandos minimos (`git log` do dia e resumo de diff quando necessario).
- Gerar resumo curto e factual, sem repetir logs inteiros.
- Perguntas: commit, push, **anexo GLPI** (opcional), backup.

## Fluxo minimo obrigatorio

1. Coletar contexto:
   - `git log --oneline --since="00:00" --format="%h %s"`
2. Nomear arquivo: `SESSAO_AAAA-MM-DD_<DESCRICAO_CURTA>.md` em `docs/05_progresso/geral/`.
3. Criar documento com: Sumario Executivo, Commits da sessao, Problemas, Decisoes, Proximas acoes.
4. Atualizar `docs/05_progresso/geral/README.md` (ou `LEIA-ME.md` se existir).
5. Versionar: `git add docs/`, sugerir `docs(geral): registra sessao AAAA-MM-DD`, confirmar, commitar.
6. Perguntar sobre push.
7. **Anexar ao GLPI (opcional):** perguntar se deve enviar o `SESSAO_*` como Document no Ticket.
   - Dry-run: `./tools/glpi/bin/glpi-document-attach --file=docs/05_progresso/geral/SESSAO_....md --ticket`
   - Apply: mesmo comando com `--apply` (somente com confirmação).
   - Opcional: acompanhamento via skill `acompanhar-chamado` apontando o arquivo/sha.
8. Perguntar sobre backup; se sim, carregar skill `backup` e executar.

## Regras essenciais

- Nao inventar atividades.
- Se nao houver commit no dia, registrar contexto real da conversa.
- Nunca usar `--force`.
- Nao anexar segredos (`.env`, tokens).

## Referencias

- Skill `documentar`
- Skill `acompanhar-chamado` (alias legado: `glpi-followup`)
- Skill `backup`
- Wrapper: `tools/glpi/bin/glpi-document-attach`
- Dicas: [DICAS_USO.md](DICAS_USO.md)
