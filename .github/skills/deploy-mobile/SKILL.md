---
name: deploy-mobile
description: "Use para deploy, release e troubleshooting do app mobile do Bot_Pan."
argument-hint: "Informe ambiente, destino e objetivo do deploy mobile."
---

# Skill: deploy-mobile

Executa deploy e release do app mobile do Bot_Pan com foco em confiabilidade e rastreabilidade.

## Quando usar
- Publicar APK ou AAB
- Validar release mobile
- Checar integrações e permissões do app
- Registrar falhas de instalação ou publicação

## Fluxo recomendado
1. Validar ambiente mobile.
2. Executar build de release.
3. Conferir dependências e assets.
4. Validar instalação ou publicação.
5. Registrar tentativa técnica se houver erro.
6. Atualizar docs de setup ou compilação se houver mudança.

## Regras
- Priorizar release em vez de debug quando houver validação real.
- Não misturar com backend ou web.
- Se o problema for de erro ou falha, usar `registrar-tentativa`.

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
