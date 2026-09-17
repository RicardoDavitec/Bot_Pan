---
name: deploy-backend
description: >-
  Deploy do backend do repositorio em foco (script/Docker do proprio clone).
  Use em deploy backend, publicar API.
argument-hint: "Ambiente e tag/sha."
---

# Skill: deploy-backend

Git root em foco.

1. Validar env e build (`build-backend`).
2. Rodar o script **deste** repo: `./scripts/deploy.sh`, `npm run deploy:server` ou o que `package.json` / `AGENTS.md` indicar.
3. Health na porta **deste** produto. Nao ocupar a porta do irmao (exemplo: SAMU 3700 vs Bot_Pan 3690 — confirmar no `AGENTS.md`/compose).
4. Falha: `registrar-tentativa` se existir.

Saida: resultado, plano vigente, proximo passo.
