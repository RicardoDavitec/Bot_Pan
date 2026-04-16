---
name: build-backend
description: >-
  Executa build, testes, validacao TypeScript e troubleshooting do backend
  Bot_Pan. Usar quando o usuario pedir build backend, npm run build api,
  validar migracoes, health check, ou corrigir erro de compilacao do backend.
---

# Build — backend

## Quando usar

- Rodar build do backend.
- Validar TypeScript, testes e migracoes.
- Preparar artefato antes de deploy.
- Diagnosticar falha de compilacao ou integracao **sem** publicar ainda (para deploy ver skill `deploy-backend`).

## Fluxo recomendado

1. Validar variaveis de ambiente e `.env` de exemplo.
2. Executar build e testes do backend conforme `package.json` do app.
3. Conferir health check e logs locais.
4. Em caso de erro, seguir [registrar-tentativa](../registrar-tentativa/SKILL.md).
5. Atualizar docs de setup ou compilacao quando o fluxo mudar.

## Regras

- Build limpo e reproduzivel.
- Nao misturar com web ou mobile na mesma resposta operacional.
- Commits: skill [commit](../commit/SKILL.md).

## Ordem de saida (resposta ao usuario)

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
