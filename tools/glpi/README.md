# CLI GLPI (MVP) — Bot_Pan

Cópia **local** do CLI de gestão GLPI (API REST legacy).  
Cada repositório mantém sua própria cópia para uso independente.

## Pré-requisitos

- `bash`, `curl`, `jq`
- `~/.secrets/GLPI-tokens.txt`:
  - `Pessoal API-GLPI` → `user_token`
  - `Grupo API-GLPI` → `App-Token`

## Config deste repo

- `.glpi/project.yaml` — `project_id: 12` (PAI)
- `.glpi/hierarchy.yaml` — IDs 12–30 (canônico Bot_Pan)
- `.glpi/workspace.yaml` — linhagem multi-repo
- `.glpi/templates/botpan-phases.*` — seed de fases

## Uso

```bash
./tools/glpi/glpi auth
./tools/glpi/glpi project get
./tools/glpi/glpi project tasks
./tools/glpi/glpi seed-phases
./tools/glpi/glpi ticket followup <id> "texto"   # exige ticket_id
```

Skill: `.github/skills/glpi-followup/SKILL.md`  
Docs: `docs/00-GLPI/INTEGRACAO_GLPI_GESTAO_PROJETOS.md`
