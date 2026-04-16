---
name: encerrar-sessao
description: >-
  Encerra o dia com resumo operacional em docs/05-gestao-projeto/geral e opcao
  de commit ou push. Usar quando o usuario pedir encerrar sessao, fechar o dia,
  resumo da sessao, ou registrar SESSAO com data. Nao usar para backup ou
  auditoria completa de docs.
---

# Encerrar sessao

## Contexto

- Resumo factual: progresso, pendencias, proximas acoes.
- Arquivo em `docs/05-gestao-projeto/geral/`.

## Modo eficiente

- Coletar commits do dia e diffs relevantes quando git estiver disponivel.
- No maximo duas perguntas: aprovacao de mensagem de commit e push.

## Fluxo minimo

1. Coletar contexto do dia.
2. Nomear: `SESSAO_AAAA-MM-DD_DESCRICAO_CURTA.md` na pasta acima.
3. Conteudo: sumario executivo, commits, problemas, decisoes, proximas acoes.
4. Atualizar `docs/05-gestao-projeto/geral/LEIA-ME.md` se existir e for necessario.
5. Propor commit com [commit](../commit/SKILL.md); perguntar sobre push.
6. Se precisar de backup antes de grandes mudancas, referir [backup](../backup/SKILL.md).

## Regras

- Nao inventar atividades.
- Se nao houver commit no dia, registrar o contexto real da sessao.
- Nao misturar com auditoria de docs completa.

## Ordem de saida

1. Resultado objetivo.
2. Estado do plano ou checklist.
3. Proximo passo para o dia seguinte.
4. Extras opcionais alinhados ao plano.
