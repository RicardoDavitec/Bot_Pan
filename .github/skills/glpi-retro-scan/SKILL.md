---
name: glpi-retro-scan
description: >-
  Candidatos S/P a ProjectTask a partir de planos markdown (mono/polyrepo).
  Com --pack, atomos so no content. Use em retro-scan, glpi retro-scan.
---

# Skill: glpi-retro-scan

Varre `.glpi/workspace.yaml`. Execucao: `tools/glpi/bin/` deste clone.

```bash
./tools/glpi/bin/glpi-retro-scan
./tools/glpi/glpi retro-scan --pack --pack-target-min=120
```

Saida em `docs/06_glpi/retro-scans/` (`_pack` nao sobrescreve o artefato anterior).

| Nivel | GLPI |
|-------|------|
| S | ProjectTask pai |
| P (~2h) | filho |
| Atomo | so `content` |

Apply apos revisao: `./tools/glpi/bin/glpi-retro-apply --from=JSON [--apply]`.

Anexo opcional ao Project/Ticket: `glpi-document-attach`. Se existir `glpi-md-to-pdf`, `.md` vira PDF no upload.

Refs: `docs/06_glpi/HIERARQUIA_S_P_GLPI.md`.
