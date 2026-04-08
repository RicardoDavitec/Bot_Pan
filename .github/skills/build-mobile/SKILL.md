---
name: build-mobile
description: "Use para build, validação, release e troubleshooting do app mobile do Bot_Pan."
argument-hint: "Informe comando, ambiente e objetivo do mobile."
---

# Skill: build-mobile

Executa tarefas de build e release do app mobile do Bot_Pan com foco em confiabilidade e rastreabilidade.

## Quando usar
- Gerar build do mobile
- Preparar release APK/AAB
- Validar permissões, assets e env do app
- Registrar falhas de build ou instalação

## Fluxo recomendado
1. Validar ambiente mobile.
2. Rodar build de release.
3. Conferir integração com backend.
4. Registrar tentativa técnica se houver erro.
5. Atualizar docs de setup e compilação quando necessário.

## Regras
- Priorizar release quando houver necessidade de teste real.
- Não misturar com tarefas do backend ou web.
- Se houver falha, usar `registrar-tentativa`.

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
