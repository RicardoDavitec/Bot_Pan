# Integração GLPI — Bot_Pan / Botão de Pânico

> Gestão de projetos e acompanhamento via API REST GLPI.  
> Documentação **canônica da hierarquia Bot_Pan** vive neste repositório.  
> Ferramentas (`tools/glpi`, skill `glpi-followup`) são **duplicadas** por repositório para uso independente (ex.: também em `samu-operacional`).

---

## 1. Objetivo

Automatizar registro e acompanhamento de:

- projetos GLPI da hierarquia GEP Botão de Pânico;
- `ProjectTask` / follow-ups quando houver chamado institucional;
- evidências de commits, planos e CI;

incluindo levantamento retroativo multi-repo da **linhagem temporal** (simp_*, Bot_Pan_Cursor, etc.).

---

## 2. Hierarquia GLPI (fonte neste repo)

Arquivo: `.glpi/hierarchy.yaml`

| Fase | Project ID |
|------|------------|
| 0. [PAI] | **12** |
| 1. Discovery | 27 |
| 2. Análise | 28 |
| 3. Projeto | 29 |
| 4.1 Implementação Front-end | 24 |
| 4.2 Implementação Back-end | 25 |
| 5. Evolução | 30 |

Template de seed de tasks: `.glpi/templates/botpan-phases.json`  
Config do repo: `.glpi/project.yaml` (`project_id: 12`)  
Bundle multi-repo: `.glpi/workspace.yaml`

---

## 3. Acesso API

| Item | Valor |
|------|--------|
| URL | `https://suporte.franca.sp.gov.br/apirest.php` |
| Secrets | `~/.secrets/GLPI-tokens.txt` (nunca no git) |
| Pessoal | `user_token` |
| Grupo | `App-Token` (obrigatório na PMF) |

Referência: `docs/00-GLPI/GLPI-rest-API-documentationmd`.

---

## 4. CLI e skill (locais neste repo)

```bash
./tools/glpi/glpi auth
./tools/glpi/glpi project get          # projeto 12
./tools/glpi/glpi project tasks
./tools/glpi/glpi ticket followup <id> "texto"   # se ticket_id configurado
./tools/glpi/glpi seed-phases                  # dry-run
./tools/glpi/glpi seed-phases --apply          # ProjectTasks sob project_id
```

Skill: `.github/skills/glpi-followup/SKILL.md`

Checklist de commit: item *follow-up GLPI enviado?* em  
`docs/05-gestao-projeto/geral/FLUXO_COMMIT_CHECKLIST.md`.

---

## 5. Linhagem multi-repo (retro-scan)

Repos em `.glpi/workspace.yaml`: `Bot_Pan`, `Bot_Pan_Cursor`, `simp_bot_pan`, baselines, recovery, `Botao_Do_Panico`, `BotPanLea`.

Ferramenta futura `glpi-retro-scan`: planos, checklists, commits e branches → candidatos a `ProjectTask`, com dry-run e deduplicação.

---

## 6. Independência entre repositórios

| O quê | Onde |
|-------|------|
| Hierarquia IDs 12–30, workspace botpan | **Só Bot_Pan** (este repo) |
| CLI + skill + lib | **Duplicado** em cada repo que use GLPI |
| Config `.glpi/project.yaml` | **Por repositório** |
| Secrets | Compartilhados em `~/.secrets/` (máquina), não no git |

Outros produtos (ex.: SAMU Operacional) mantêm a própria pasta `docs/00-GLPI/` e `.glpi/` sem hospedar a hierarquia Bot_Pan.

---

## 7. Roadmap local

1. Preencher `ticket_id` em `.glpi/project.yaml` quando houver chamado ativo
2. Usar `glpi-followup` no fluxo de commit/sessão
3. Implementar `glpi-retro-scan` sobre `.glpi/workspace.yaml`
4. Job CI `glpi-notify` (opcional)

---

*Migrado/consolidado a partir da iniciativa GLPI PMF (17/07/2026). Não commitar até autorização explícita.*
