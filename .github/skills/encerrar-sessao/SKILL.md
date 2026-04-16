---
name: encerrar-sessao
description: "Use para encerrar sessao, finalizar dia ou registrar resumo operacional do Bot_Pan. Cria SESSAO_AAAA-MM-DD em docs/05-gestao-projeto/geral e conduz commit/push se solicitado."
argument-hint: "Informe foco da sessao (ex: backend, docs, deploy, mobile) ou deixe vazio para resumo automatico."
---

# Skill: encerrar-sessao

Fecha a sessao do dia com registro objetivo em `docs/05-gestao-projeto/geral/`.

## Contexto do Bot_Pan
- O projeto combina backend, web, mobile e documentacao operacional
- O resumo deve refletir progresso real, pendencias e proximas acoes
- A sessao deve deixar rastreio claro para continuidade no dia seguinte

## Modo eficiente
- Coletar apenas o necessario: commits do dia e resumo de diffs quando relevante
- Gerar resumo curto e factual
- Fazer no maximo 2 perguntas: commit e push

## Fluxo minimo obrigatorio
1. Coletar contexto do dia quando houver git disponivel.
2. Nomear arquivo: `SESSAO_AAAA-MM-DD_<DESCRICAO_CURTA>.md` em `docs/05-gestao-projeto/geral/`.
3. Criar documento com: sumario executivo, commits, problemas, decisoes e proximas acoes.
4. Atualizar `docs/05-gestao-projeto/geral/LEIA-ME.md` se necessario.
5. Sugerir commit no formato obrigatorio: `<emoji> <tipo>(<escopo>): <mensagem-curta-pt-br-sem-acentos>_DD_MM_YY-hh_mm`.
6. Perguntar sobre push.
7. Se houver necessidade de backup, orientar o uso do skill apropriado.

## Regras essenciais
- Nao inventar atividades.
- Se nao houver commit no dia, registrar o contexto real da conversa.
- Nao misturar com backup ou auditoria de docs.

## Saida padrao esperada
- Resultado objetivo do encerramento
- Estado atual do plano/checklist
- Proximo item para continuidade no dia seguinte
- Ideias extras apenas se nao desviarem do fluxo principal

## Ordem fixa de saida
1. Resultado objetivo
2. Estado do plano/checklist
3. Proximo passo
4. Extras opcionais alinhados ao plano
