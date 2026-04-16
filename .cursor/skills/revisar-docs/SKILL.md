---
name: revisar-docs
description: >-
  Audita estrutura de docs/, links internos, indices e convencoes de nome do
  Bot_Pan. Usar quando o usuario pedir revisar documentacao, auditar docs,
  links quebrados, pastas sem readme, ou consistencia da arvore docs/.
---

# Revisar docs

## Contexto

- Escopo padrao: `docs/` ou subpasta indicada pelo usuario.
- Priorizar achados acionaveis e contagens.

## Modo eficiente

- Verificacoes em lote; resposta com contagens e caminhos.
- Uma pergunta de acao: corrigir automaticamente itens leves ou importantes, ou apenas relatar.

## Fluxo minimo

1. Arquivos indevidos na raiz de `docs/`.
2. Pastas sem `README.md` ou indice equivalente.
3. Historicos sem data, nomes fora do padrao, links internos quebrados.
4. Classificar severidade: critico, importante, leve.
5. Relatorio em `docs/05-gestao-projeto/geral/` quando for auditoria formal.
6. Oferecer correcoes para itens leves e importantes apos confirmacao de escopo.
7. Propor commit com [commit](../commit/SKILL.md) se houver correcoes.

## Regras

- Nao usar para criar doc de progresso ou log de tentativa (outros skills).
- Nao ignorar links quebrados.
- Nao fazer alteracoes amplas sem confirmar escopo.

## Ordem de saida

1. Resultado objetivo da auditoria.
2. Estado do plano ou checklist de documentacao.
3. Proximo passo de correcao ou validacao.
4. Extras opcionais alinhados ao plano.
