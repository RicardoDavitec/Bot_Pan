---
name: glpi-followup
description: "DEPRECATED alias de acompanhar-chamado. Redireciona para a skill primaria; nao usar em novos fluxos."
---

# Skill: glpi-followup (deprecated)

**Deprecated desde o kit v2.0.0 (modelo F/S/P, schema 2).**

Preferir **`acompanhar-chamado`**.

Se esta skill for acionada pelo nome legado, carregar e seguir **integralmente**
[`.cursor/skills/acompanhar-chamado/SKILL.md`](../acompanhar-chamado/SKILL.md).

Motivo: o modelo passou de 3 niveis (Projeto -> S -> P) para 4 niveis
(Projeto -> **F** -> S -> P), com as 5 fases
F1 Planejamento · F2 Implementacao · F3 Testes Internos · F4 Homologacao · F5 Aprovacao.

Migracao de codes: `./tools/glpi/bin/glpi-migrate-codes --dry-run`
