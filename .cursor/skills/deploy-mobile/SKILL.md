---
name: deploy-mobile
description: >-
  Orienta deploy, release e troubleshooting de distribuicao mobile Bot_Pan
  (loja, apk interno, pipeline). Usar quando o usuario pedir deploy mobile,
  publicar apk ou aab, track interno, ou falha de instalacao ou publicacao.
---

# Deploy — mobile

## Quando usar

- Publicar APK ou AAB.
- Validar release mobile em canal interno ou loja.
- Checar integracoes e permissoes apos publicacao.
- Diagnosticar falha de instalacao ou publicacao.

## Fluxo recomendado

1. Validar ambiente e credenciais de publicacao quando existirem.
2. Executar build de release.
3. Conferir dependencias, assets e assinatura.
4. Validar instalacao ou envio ao destino.
5. Em erro, seguir [registrar-tentativa](../registrar-tentativa/SKILL.md).
6. Atualizar docs de compilacao se o fluxo mudar.

## Regras

- Priorizar release em vez de debug quando houver validacao em dispositivo real.
- Nao misturar com backend ou web sem necessidade.
- Commits: [commit](../commit/SKILL.md).

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo.
4. Extras opcionais alinhados ao plano.
