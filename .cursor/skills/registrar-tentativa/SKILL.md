---
name: registrar-tentativa
description: >-
  Registra falhas e tentativas tecnicas de build, deploy, configuracao ou
  integracao em docs/03-compilacao. Usar quando o usuario pedir registrar
  tentativa, log de erro, falha de build, deploy quebrado, ssh, proxy, DNS, ou
  documentar troubleshooting tecnico. Nao usar para resumo geral de sessao.
---

# Registrar tentativa

## Contexto

- Aprendizado reutilizavel em `docs/03-compilacao/` e subpastas.
- Cada falha relevante: causa, efeito, solucao, proximo passo.

## Modo eficiente

- Pedido vago: no maximo duas perguntas (comando e mensagem de erro).
- "Registrar tentativa" so: inferir contexto recente e escolher o log mais provavel.
- Atualizar checklist quando o estado do plano mudar.

## Ciclo obrigatorio

- Sequencia de tentativas ate resolver ou isolar bloqueio.
- Registrar cada falha com causa, efeito e pista.
- Registrar solucao final separadamente, com o que mudou.

## Fluxo minimo

1. Identificar escopo da tentativa.
2. Criar ou atualizar log em `docs/03-compilacao/` (por exemplo `problemas-e-solucoes/`).
3. Atualizar correlacao de tentativas se existir no projeto.
4. Sinalizar atualizacao de checklist se houver impacto funcional.
5. Versionar mudancas em `docs/` quando fizer sentido.
6. Propor commit com [commit](../commit/SKILL.md).

## Interpretacao

- Erro de compilacao: priorizar `docs/03-compilacao/problemas-e-solucoes/`.
- Deploy: mesmo tronco, com detalhe de ambiente e comando.

## Regras

- Nao usar para resumo geral de progresso (ver [encerrar-sessao](../encerrar-sessao/SKILL.md)).
- Separar sintoma de causa raiz quando conhecida.

## Ordem de saida

1. Tentativa executada.
2. Falha ou resultado.
3. Mudanca aplicada.
4. Proximo item do plano.
5. Alternativas apenas se alinhadas ao plano.
