---
name: documentar
description: >-
  Cria ou atualiza documentacao operacional em docs/, README e planos do
  Bot_Pan. Usar quando o usuario pedir documentar, guia, relatorio, plano,
  decisao, atualizar readme, ou registrar progresso em pastas docs/. Nao usar
  para log tecnico de erro de build ou deploy (usar registrar-tentativa).
---

# Documentar

## Contexto

- Monorepo: `apps/backend`, `apps/web`, `apps/mobile`, `docs/`.
- Nomes e titulos preferencialmente em portugues, foco em execucao.

## Modo eficiente

- Pedido vago: no maximo duas perguntas curtas (destino e objetivo).
- Pedido so "documente": inferir contexto recente e propor pasta em `docs/`.
- Manter checklists e todo alinhados ao plano quando o estado mudar.
- Resposta curta: arquivos tocados, indices atualizados, status.

## Ciclo

- Registrar tentativas frustradas antes de mudar de rumo.
- Se o rumo mudar, registrar a justificativa na doc.

## Fluxo minimo

1. Identificar tipo, modulo e pasta alvo em `docs/`.
2. Nomear arquivo:
   - Historico: `CATEGORIA_AAAA-MM-DD_DESCRICAO_CURTA.md`
   - Perene: `DESCRICAO_DO_ASSUNTO.md`
3. Conteudo: cabecalho, sumario executivo, secoes objetivas.
4. Atualizar `README.md` da pasta de destino se existir.
5. Se o foco for falha de build ou deploy, usar [registrar-tentativa](../registrar-tentativa/SKILL.md).
6. Apos alteracao relevante, propor commit com [commit](../commit/SKILL.md).

## Interpretacao de pedidos

- "documente o frontend" -> material em `docs/` ligado ao frontend.
- "documente migracao do servidor" -> `docs/05-gestao-projeto/infra/` ou equivalente.
- "documente tentativas" -> logs em `docs/03-compilacao/` via registrar-tentativa.

## Regras

- Evitar arquivo solto na raiz de `docs/`.
- Historicos com data `AAAA-MM-DD`.
- Nao usar `--force` em fluxos de documentacao.

## Ordem de saida

1. Resultado objetivo.
2. O que falta do plano.
3. Proximo item do checklist.
4. Opcoes de continuidade apenas se forem uteis.
