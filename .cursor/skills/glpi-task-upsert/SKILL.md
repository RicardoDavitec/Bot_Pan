---
name: glpi-task-upsert
description: "DEPRECATED alias de glpi-node-upsert. Redireciona para a skill primaria; nao usar em novos fluxos."
---

# Skill: glpi-task-upsert (deprecated)

**Deprecated desde o kit v2.0.0 (modelo F/S/P, schema 2).**

Preferir **`glpi-node-upsert`**.

Se esta skill for acionada pelo nome legado, carregar e seguir **integralmente**
[`.cursor/skills/glpi-node-upsert/SKILL.md`](../glpi-node-upsert/SKILL.md).

Motivo: o modelo passou de 3 niveis (Projeto -> S -> P) para 4 niveis
(Projeto -> **F** -> S -> P), com as 5 fases
F1 Planejamento · F2 Implementacao · F3 Testes Internos · F4 Homologacao · F5 Aprovacao.

Migracao de codes: `./tools/glpi/bin/glpi-migrate-codes --dry-run`
