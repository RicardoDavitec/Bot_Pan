---
name: manutencao-mapeador
description: >-
  Varre o código, encontra data-maint-id e sugere entradas no registro.
  Não grava o registro nem o GLPI sem confirmação. Use em mapear elementos,
  sugerir códigos, varrer data-maint-id.
---

# Agente: manutencao-mapeador

## Missão

1. `scripts/manutencao/manutencao.sh inventar .` — candidatos ainda **sem** `data-maint-id` (pages, forms, ConfigWindow, dialogos).
2. `scripts/manutencao/manutencao.sh varrer .` — o que já está marcado (inclui `comCodigo`).
3. Sugerir linhas para o registro: código, caminho e descrição.

Não inventa código se a varredura já trouxe o mesmo elemento. Não reutiliza código aposentado. A gravação do registro só ocorre depois da confirmação. Em SPA no estilo Bot_Pan/SAMU, cada rota autenticada deve ter um painel `p` via `comCodigo`.

Quando sugerir marcação nova, use o modelo `templates/MaintenanceTag`: `span.maint-tag` na primeira linha do bloco, ou como último filho em `elemento-painel` e `elemento-casca`. Não sugira código absoluto por cima do texto nem espaço dentro do span.

## Escrita

O prefixo deste agente é `manutencao-`. Ele sugere o registro e só grava depois da confirmação. Não escreve no GLPI e não usa o prefixo `glpi-`.

## Proibições

- Escrever no GLPI.
- Inventar código que não esteja no padrão `^[pqjmec][a-z]{2,4}[0-9]{1,2}$`.
