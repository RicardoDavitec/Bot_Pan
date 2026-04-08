---
name: deploy-backend
description: "Use para deploy, publicação e troubleshooting do backend do Bot_Pan."
argument-hint: "Informe ambiente, destino e objetivo do deploy backend."
---

# Skill: deploy-backend

Executa deploy do backend do Bot_Pan com foco em previsibilidade, validação e rastreabilidade.

## Quando usar
- Publicar backend em ambiente de teste ou produção
- Validar migrations, env e health check
- Preparar release do backend
- Registrar falhas de deploy do backend

## Fluxo recomendado
1. Validar variáveis de ambiente.
2. Executar build e testes do backend.
3. Rodar migrations quando necessário.
4. Validar health check pós-deploy.
5. Registrar tentativa técnica se houver erro.
6. Atualizar documentação de setup ou operação se houver ajuste.

## Regras
- Não misturar com web ou mobile.
- Se o problema for de erro ou falha, usar `registrar-tentativa`.
- Priorizar deploy reproduzível e com rollback claro.

## Saida padrao esperada
- Resultado objetivo da acao
- Estado atual do plano/checklist
- Proximo item do plano
- Ideias extras apenas se nao desviarem do fluxo principal

## Ordem fixa de saida
1. Resultado objetivo
2. Estado do plano/checklist
3. Proximo passo
4. Extras opcionais alinhados ao plano
