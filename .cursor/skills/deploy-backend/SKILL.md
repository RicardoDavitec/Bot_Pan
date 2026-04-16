---
name: deploy-backend
description: >-
  Orienta deploy, publicacao e troubleshooting do backend Bot_Pan em ambiente
  alvo. Usar quando o usuario pedir deploy backend, producao ou homologacao da
  API, migracao em servidor, health check pos-deploy, ou falha de publicacao do
  backend.
---

# Deploy — backend

## Quando usar

- Publicar backend em teste ou producao.
- Validar migracoes, env e health check apos publicacao.
- Preparar release operacional do backend.
- Diagnosticar falha de deploy (registrar detalhes com [registrar-tentativa](../registrar-tentativa/SKILL.md)).

## Fluxo recomendado

1. Validar variaveis de ambiente no destino.
2. Executar build e testes antes do deploy.
3. Rodar migracoes quando aplicavel.
4. Validar health check pos-deploy.
5. Em falha, registrar tentativa e nao ocultar rollback.
6. Atualizar documentacao de operacao se o procedimento mudar.

## Regras

- Nao misturar com web ou mobile na mesma sequencia de comandos sem necessidade.
- Processo reproduzivel e com plano de rollback claro.
- Commits: [commit](../commit/SKILL.md).

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
