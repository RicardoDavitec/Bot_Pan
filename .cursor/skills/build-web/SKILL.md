---
name: build-web
description: >-
  Executa build, validacao e troubleshooting do frontend web Bot_Pan. Usar
  quando o usuario pedir build web, painel admin, vite ou next build, validar
  env publica, ou corrigir erro de build do frontend.
---

# Build — web

## Quando usar

- Rodar build do painel web.
- Validar env publica e integracao com API.
- Preparar artefato antes de deploy (deploy: skill `deploy-web`).
- Registrar falhas de build do frontend.

## Fluxo recomendado

1. Validar env e dependencias do pacote web.
2. Rodar build do web.
3. Conferir integracao com backend (URL base, CORS quando aplicavel).
4. Em erro, seguir [registrar-tentativa](../registrar-tentativa/SKILL.md).
5. Atualizar docs de operacao quando necessario.

## Regras

- Nao misturar com backend ou mobile.
- Comandos simples e reproduziveis.
- Commits: [commit](../commit/SKILL.md).

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
