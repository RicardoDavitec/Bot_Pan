---
name: build-mobile
description: >-
  Executa build, release APK ou AAB e troubleshooting do app mobile Bot_Pan
  (Expo/React Native ou fluxos documentados). Usar quando o usuario pedir
  build mobile, apk, aab, eas, gradle, expo prebuild, ou erro de release.
---

# Build — mobile

## Quando usar

- Gerar build do mobile.
- Preparar release APK ou AAB.
- Validar permissoes, assets e variaveis do app.
- Diagnosticar falha de build ou instalacao local.

## Fluxo recomendado

1. Validar ambiente (Node, Android SDK, scripts em `scripts/` quando existirem).
2. Rodar build de release conforme documentacao em `docs/03-compilacao/mobile/`.
3. Conferir integracao com backend (URL base, canais).
4. Em erro, seguir [registrar-tentativa](../registrar-tentativa/SKILL.md).
5. Atualizar docs de setup e compilacao quando o fluxo mudar.

## Regras

- Priorizar release quando houver teste em dispositivo real.
- Nao misturar com backend ou web na mesma operacao.
- Commits: [commit](../commit/SKILL.md).

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
