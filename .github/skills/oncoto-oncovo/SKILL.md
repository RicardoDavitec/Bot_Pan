---
name: oncoto_oncovo
description: "Skill para situar onde estamos (oncoto) e onde vamos (oncovo). Levanta estado atual do projeto a partir de documentação e sugere próximos passos e interpretação de agente."
keywords:
  - oncoto
  - oncovo
  - situar
  - levantar estatus
  - próximos passos
  - continuar
  - checklist
applyWhen:
  - "quando pedir 'onde estou' ou 'onde vou' ou usar palavras-chave: oncoto, oncovo, situar, levantar, estatus"
assets:
  - scripts/oncoto_oncovo.sh
sources:
  - docs/
  - docs/05-gestao-projeto/
  - docs/01-arquitetura/
  - docs/09-visao-e-escopo/
behavior:
  - Summary: coleta e resume o estado atual baseado em `docs/RESUMO_EXECUTIVO.md`, `docs/CHECKLIST*.md`, e documentos de gestão de projeto.
  - Output: lista com as duas últimas tarefas realizadas, reavaliação das próximas etapas planeadas e sugestão de uma etapa extra de interpretação pelo agente.
  - Automation: pode rodar `scripts/oncoto_oncovo.sh` para gerar o relatório automático (últimos checks, próximos passos detectados, commits recentes).
examples:
  - "/oncoto_oncovo — mostrar onde estou, próximas etapas e sugerir interpretação extra"
---

Descrição:
Este Skill ajuda a situar o time sobre o estado atual do projeto (oncoto) e os próximos passos (oncovo). Ele procura por checklists, sessões de gestão e cronograma nas pastas `docs/` e, quando disponível, sumariza também informações dos commits locais e remotos.

Uso:
- Execute o script `scripts/oncoto_oncovo.sh` no repositório para um relatório rápido.
- Pergunte ao agente: "Onde estou e onde vou?" ou use as palavras-chave listadas no frontmatter.

Observações de implementação:
- Prioriza `docs/CHECKLIST.md`, `docs/CHECKLIST_DIA_A_DIA.md`, `docs/RESUMO_EXECUTIVO.md`, `docs/CRONOGRAMA.md` e `docs/05-gestao-projeto/`.
- Recomenda rodar o script em um clone com histórico de git para incluir commits recentes e remotos (o script tentará `git fetch --all`).

Autores:
- Gerado automaticamente via agente (parceiro de IA)
