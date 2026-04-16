---
name: deploy-web
description: >-
  Orienta deploy, publicacao e troubleshooting do frontend web Bot_Pan. Usar
  quando o usuario pedir deploy web, publicar painel, CDN, bucket estatico,
  validar env publica pos-deploy, ou falha de publicacao do web.
---

# Deploy — web

## Quando usar

- Publicar o painel web.
- Validar build e variaveis publicas no destino.
- Checar integracao com API apos publicacao.
- Diagnosticar falha de deploy do frontend.

## Fluxo recomendado

1. Validar env do web no ambiente alvo.
2. Executar build de producao.
3. Conferir integracao com backend.
4. Validar publicacao (URL, cache, headers).
5. Em erro, seguir [registrar-tentativa](../registrar-tentativa/SKILL.md).
6. Ajustar docs de operacao quando necessario.

## Regras

- Nao misturar com backend ou mobile sem contexto claro.
- Processo simples e repetivel.
- Commits: [commit](../commit/SKILL.md).

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
