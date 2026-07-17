---
name: glpi-followup
description: "Envia ITILFollowup no chamado GLPI do Bot_Pan (auditoria institucional)."
---

# Skill: glpi-followup (Bot_Pan)

Registra acompanhamento no chamado GLPI via CLI **deste** repositório.

## Pre-requisitos

- `curl`, `jq`
- `~/.secrets/GLPI-tokens.txt`: Pessoal → user_token; Grupo → App-Token
- `.glpi/project.yaml` com `ticket_id` preenchido (obrigatorio para follow-up)
- Hierarquia do projeto: `.glpi/hierarchy.yaml` (IDs 12–30)

## Comando

```bash
./tools/glpi/glpi ticket followup - "<texto>"
# ou id explicito:
./tools/glpi/glpi ticket followup <ticket_id> "<texto>"
```

## Conteudo sugerido

1. Fase GLPI (Discovery / Análise / …) ou item do plano
2. Resumo objetivo
3. Evidencia (commit, PR, build)
4. Proximo passo

## Regras

- Nao enviar tokens, senhas ou dados sensiveis.
- Apos sucesso, marcar *follow-up GLPI enviado?* em `FLUXO_COMMIT_CHECKLIST.md`.
- Documentacao da hierarquia Bot_Pan fica **neste** repo (`docs/00-GLPI/`, `.glpi/hierarchy.yaml`).
- Ferramentas sao locais a cada repositorio (nao depender do CLI de outro clone).

## Auxiliares

```bash
./tools/glpi/glpi project get
./tools/glpi/glpi project tasks
./tools/glpi/glpi seed-phases
```

## Referencias

- `docs/00-GLPI/INTEGRACAO_GLPI_GESTAO_PROJETOS.md`
- `tools/glpi/README.md`
