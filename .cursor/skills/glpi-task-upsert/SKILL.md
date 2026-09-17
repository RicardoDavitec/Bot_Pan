---
name: glpi-task-upsert
description: >-
  Cria ou atualiza ProjectTask S/P no GLPI (GEP, %, datas). Opcional
  --attach=arquivo (md vira PDF se o CLI converter). Use em glpi-task-upsert.
---

# Skill: glpi-task-upsert

```bash
./tools/glpi/bin/glpi-task-upsert --code=S4 --name="..." --state=gep3 --percent=60
./tools/glpi/bin/glpi-task-upsert --code=S4.P5 --parent-code=S4 --name="..." --apply
./tools/glpi/bin/glpi-task-upsert --code=S4.P5 --parent-code=S4 --attach=docs/.../SESSAO_....md --apply
```

Dry-run por padrao; `--apply` so com confirmacao. `GLPI_DRY_RUN=1` forca dry-run.

GEP: `gep7` feito (real_* se houver); `gep3` em andamento (`real_end` vazio salvo confirmado); `gep1` nao iniciado (reais vazios).

Anexo avulso: `glpi-document-attach --file=PATH --code=S4.P5 --apply`. `.md` → PDF se o conversor existir (`--raw` mantem Markdown).
