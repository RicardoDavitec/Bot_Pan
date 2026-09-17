---
name: acompanhar-chamado
description: >-
  Acompanha chamado GLPI (ITILFollowup). Sugere titulo Modulo-Fase-Pacote-acao,
  pergunta edicao e envia follow-up (anexo opcional, PDF se o CLI converter).
  Use em acompanhar chamado, follow-up GLPI, glpi-followup.
argument-hint: "Opcional: resumo da entrega ou codigo Sx.Py."
---

# Skill: acompanhar-chamado

Registra acompanhamento no chamado GLPI via CLI **deste** clone. Alias legado: `glpi-followup`.

## Pre-requisitos

- `curl`, `jq`; secrets `~/.secrets/glpi.env` (ou legado `GLPI-tokens.txt`)
- Homolog: `./tools/glpi/glpi --env=homolog …` (nao grava producao)
- `.glpi/project.yaml` com `ticket_id`; `.glpi/instance.yaml`

## Titulo (antes do envio)

Primeira linha do texto. Padrao:

```text
{Modulo} - {Fase|esporadico} [- {Pacote}] - {Acao concreta}
```

Modulo: `Web`, `Mobile`, `Backend`, `Geral`, `Infra`, `Docs`, `PostgreSQL`.  
Proibido no titulo: proximos passos, checklists, WIP, misc.

1. Sugerir titulo; usuario confirma (`ok`/`sim`) ou edita.
2. Sem edicao util → usar a sugestao.
3. So entao montar corpo e enviar.

```text
{titulo}

{resumo 1-3 linhas}
Evidencia: commit {sha} / PR / health OK
Proximo: {passo curto}
```

```bash
./tools/glpi/bin/glpi-followup - "<texto com titulo na 1a linha>"
```

## Anexo opcional

Perguntar antes de `--apply`. Se existir `tools/glpi/bin/glpi-md-to-pdf`, o CLI converte `.md` → **PDF** no upload (nao usar `--raw` salvo pedido).

```bash
./tools/glpi/bin/glpi-document-attach --file=docs/05_progresso/geral/SESSAO_....md --ticket
./tools/glpi/bin/glpi-document-attach --file=... --ticket --apply
```

Nao enviar senhas, tokens, dados clinicos. Wrappers `tools/glpi/bin/` deste clone.
